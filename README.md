# Glassmorphism Currency Converter

A clean, modern, and production-ready Full Stack Currency Converter built using a **Python Flask** backend and a responsive, interactive **HTML/CSS/JavaScript** frontend. The interface applies glassmorphism styling rules over smooth gradient patterns, featuring real-time conversion calculations via an open-access exchange rate API.

## 🚀 Key Architectural Features
* **Live Exchange Inquiries:** Fetches live transaction data from an external open exchange market service.
* **Server-Side Request Optimization:** Utilizes an in-memory server cache system configured to throttle API lookups to 10-minute intervals, ensuring responsive performance and preventing rate limit consumption.
* **Responsive Layout Architecture:** Smoothly adapts between full desktop spaces and small screen mobile formats using explicit CSS grid layouts and modern media queries.
* **Glassmorphic Presentation Layers:** Features a sleek presentation engine using `backdrop-filter` rules, transparent grid borders, dynamic loading micro-animations, and clean custom error display panels.

---

## 📂 Project Repository Tree
```text
currency-converter/
│
├── app.py                  # Flask main engine configuration and endpoint hub
├── requirements.txt        # Managed Python dependencies
├── README.md               # Portfolio system documentation
├── .gitignore              # Repository safety rule filtering setup
│
├── templates/
│   └── index.html          # Semantic HTML user layout structure
│
└── static/
    ├── css/
    │   └── style.css       # Layout designs, glass themes, and animations
    └── js/
        └── script.js       # Asynchronous fetch orchestration & DOM controls