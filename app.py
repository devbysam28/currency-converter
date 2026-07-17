import os
import time
from flask import Flask, render_template, jsonify, request
import requests

app = Flask(__name__)

# Free ExchangeRate-API endpoint (using the pair conversion endpoint)
# Standard structure: https://v6.exchangerate-api.com/v6/YOUR-API-KEY/pair/FROM/TO
API_URL = "https://open.er-api.com/v6/latest/"

# Simple in-memory cache to stay polite to the free API
# Caches response for 10 minutes (600 seconds)
cache = {
    "data": None,
    "timestamp": 0
}
CACHE_DURATION = 600 

def fetch_exchange_rates(base_currency="USD"):
    """
    Fetches latest exchange rates from the free public API.
    Implements standard error handling and fallback checks.
    """
    current_time = time.time()
    
    # Check if we have valid cached data for the same base currency
    if cache["data"] and (current_time - cache["timestamp"] < CACHE_DURATION):
        if cache["data"].get("base_code") == base_currency:
            return cache["data"], None

    try:
        # Fetching data using the free tier open endpoint (no key required for this specific URL structure)
        response = requests.get(f"{API_URL}{base_currency}", timeout=10)
        response.raise_for_status()
        data = response.json()
        
        if data.get("result") == "success":
            # Update cache
            cache["data"] = data
            cache["timestamp"] = current_time
            return data, None
        else:
            return None, "API returned an error state."
            
    except requests.exceptions.RequestException as e:
        return None, f"Failed to connect to exchange rate service: {str(e)}"

@app.route("/")
def index():
    """Renders the main layout interface."""
    return render_template("index.html")

@app.route("/api/convert", methods=["GET"])
def convert():
    """
    API endpoint for currency conversion.
    Expects query parameters: from, to, amount
    Returns: json payload with rate, result, and update timestamp
    """
    from_currency = request.args.get("from", "USD").upper()
    to_currency = request.args.get("to", "EUR").upper()
    amount_str = request.args.get("amount", "1")
    
    # Input verification
    try:
        amount = float(amount_str)
        if amount < 0:
            return jsonify({"error": "Amount must be a positive number."}), 400
    except ValueError:
        return jsonify({"error": "Invalid amount provided."}), 400

    # Fetch live rates based on the source currency
    data, error = fetch_exchange_rates(from_currency)
    
    if error:
        return jsonify({"error": error}), 500
        
    rates = data.get("rates", {})
    
    if to_currency not in rates:
        return jsonify({"error": f"Target currency '{to_currency}' not supported."}), 400
        
    rate = rates[to_currency]
    converted_amount = amount * rate
    last_updated = data.get("time_last_update_utc", "Unknown")

    return jsonify({
        "success": True,
        "from": from_currency,
        "to": to_currency,
        "amount": amount,
        "rate": rate,
        "result": round(converted_amount, 2),
        "last_updated": last_updated
    })

if __name__ == "__main__":
    # Standard development server configurations
    app.run(debug=True, host="127.0.0.1", port=5000)