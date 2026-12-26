
import React, { useState, useEffect } from "react";
import "./App.css";

const menus = {
  home: {
    title: "Welcome to Ebirr Service",
    options: ["Ebirr Kaafi", "Coopay Ebirr", "NIB Ebirr", "Wegagen Ebirr", "AHADU Ebirr"],
  },
  kaafi: {
    title: "Welcome to Ebirr Kaafi",
    options: [
      "Send Money", "Buy Airtime", "Buy Package", "Pay Bill",
      "Cash In", "Cash Out", "Bank Transfer", "Merchant Payment",
      "Check Balance", "Mini Statement", "Cardless Withdrawal", "More Services",
    ],
  },
  more: {
    title: "More Services",
    options: [
      "Receive Money", "QR Payment", "Remittance", "Utility Payment",
      "Electricity Payment", "Water Payment", "School Fee",
      "Government Payment", "Account Services", "Language",
    ],
  },
  airtime: { title: "Buy Airtime", options: ["My Number", "Other Number"] },
  package: { title: "Buy Package", options: ["Internet Package", "Voice Package", "SMS Package", "Combo Package"] },
  bills: { title: "Pay Bill", options: ["Electricity", "Water", "Other Bills"] },
  account: { title: "Account Services", options: ["Change PIN", "Account Information", "Transaction History", "Help"] },
  language: { title: "Select Language", options: ["English", "Amharic"] },
};

const flowNames = {
  "Send Money": "Please Enter Receiver Mobile",
  "Other Number": "Please Enter Mobile",
  "My Number": "Please Enter Mobile",
  "Cash In": "Please Enter Mobile",
  "Cash Out": "Please Enter Mobile",
  "Bank Transfer": "Please Enter Account Number",
  "Merchant Payment": "Please Enter Merchant Number",
  "QR Payment": "Please Enter QR Reference",
  "Receive Money": "Please Enter Reference Number",
  Electricity: "Please Enter Customer Number",
  Water: "Please Enter Customer Number",
  "Other Bills": "Please Enter Bill Reference",
  "School Fee": "Please Enter Student Reference",
  "Government Payment": "Please Enter Payment Reference",
  "Internet Package": "Please Enter Mobile",
  "Voice Package": "Please Enter Mobile",
  "SMS Package": "Please Enter Mobile",
  "Combo Package": "Please Enter Mobile",
  "Change PIN": "Please Enter Current PIN",
  Remittance: "Please Enter Reference Number",
  "Cardless Withdrawal": "Please Enter Mobile",
};

const AMOUNT_SERVICES = [
  "Send Money", "Buy Airtime", "Buy Package", "Cash In", "Cash Out",
  "Bank Transfer", "Merchant Payment", "QR Payment", "Electricity",
  "Water", "Other Bills", "School Fee", "Government Payment",
  "Internet Package", "Voice Package", "SMS Package", "Combo Package",
];

const STORAGE_KEY = "ebirr-kaafi-demo-transactions";

export default function App() {
  const [menu, setMenu] = useState("home");
  const [history, setHistory] = useState([]);
  const [step, setStep] = useState("menu");
  const [input, setInput] = useState("");
  const [service, setService] = useState("");
  const [recipient, setRecipient] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [balance, setBalance] = useState(15450);
  const [receipt, setReceipt] = useState(null);
  const [transactions, setTransactions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  });

  const current = menus[menu];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

  function openMenu(name) {
    setHistory(old => [...old, menu]);
    setMenu(name);
    setStep("menu");
    setInput("");
    setMessage("");
  }

  function reset() {
    setMenu("home");
    setHistory([]);
    setStep("menu");
    setInput("");
    setService("");
    setRecipient("");
    setRecipientName("");
    setAmount("");
    setMessage("");
    setReceipt(null);
  }

  function goBack() {
    setMessage("");
    setInput("");

    if (step === "confirm") return setStep("pin");
    if (step === "pin") return setStep("amount");
    if (step === "amount") return setStep(service === "Send Money" ? "name" : "recipient");
    if (step === "name") return setStep("recipient");

    if (step !== "menu") {
      setStep("menu");
      return;
    }

    if (history.length) {
      setMenu(history[history.length - 1]);
      setHistory(old => old.slice(0, -1));
    } else {
      setMenu("home");
    }
  }

  function startFlow(name) {
    setService(name);
    setInput("");
    setMessage("");

    if (name === "Check Balance") return setStep("balance");
    if (name === "Mini Statement" || name === "Transaction History") return setStep("statement");
    if (name === "Help") return setStep("help");
    if (name === "Account Information") return setStep("accountInfo");
    setStep("recipient");
  }

  function selectOption() {
    const number = Number(input.trim());

    if (!Number.isInteger(number) || number < 1 || number > current.options.length) {
      setMessage("Invalid selection. Please try again.");
      return;
    }

    const selected = current.options[number - 1];
    setInput("");
    setMessage("");

    if (menu === "home") {
      if (number === 1) return openMenu("kaafi");
      setService(selected);
      setStep("provider");
      return;
    }

    const submenu = {
      "More Services": "more",
      "Buy Airtime": "airtime",
      "Buy Package": "package",
      "Pay Bill": "bills",
      "Account Services": "account",
      Language: "language",
    };

    if (submenu[selected]) return openMenu(submenu[selected]);
    if (menu === "language") {
      setService(selected);
      setStep("languageResult");
      return;
    }

    startFlow(selected);
  }

  function sendInput() {
    setMessage("");

    if (step === "menu") return selectOption();

    if (step === "provider") {
      setStep("recipient");
      setInput("");
      return;
    }

    if (step === "recipient") {
      const value = input.trim();
      if (!/^[0-9]{4,15}$/.test(value)) {
        setMessage("Please enter a valid number.");
        return;
      }
      setRecipient(value);
      setInput("");
      setStep(service === "Send Money" ? "name" : "amount");
      return;
    }

    if (step === "name") {
      if (!input.trim()) {
        setMessage("Please enter recipient name.");
        return;
      }
      setRecipientName(input.trim().toUpperCase());
      setInput("");
      setStep("amount");
      return;
    }

    if (step === "amount") {
      const value = Number(input);
      if (!Number.isFinite(value) || value <= 0) {
        setMessage("Please enter a valid amount.");
        return;
      }
      if (value > balance) {
        setMessage("Insufficient demo balance.");
        return;
      }
      setAmount(String(value));
      setInput("");
      setStep("pin");
      return;
    }

    if (step === "pin") {
      if (!/^[0-9]{4}$/.test(input) || input !== "1234") {
        setMessage("Incorrect demo PIN. Try again.");
        setInput("");
        return;
      }
      setInput("");
      setStep("confirm");
      return;
    }

    if (step === "confirm") {
      if (input.trim() !== "1") {
        setMessage("Enter 1 to confirm, or press Back to cancel.");
        return;
      }

      const transaction = {
        id: "DEMO" + Date.now().toString().slice(-9),
        service,
        recipient,
        recipientName: recipientName || "DEMO CUSTOMER",
        amount: Number(amount),
        date: new Date().toLocaleString(),
        status: "DEMO ONLY",
      };

      setTransactions(old => [transaction, ...old]);
      setBalance(old => old - Number(amount));
      setReceipt(transaction);
      setInput("");
      setStep("success");
    }
  }

  function renderContent() {
    if (step === "menu") {
      return <>
        <div className="ussd-title">{current.title}</div>
        <div className="ussd-options">
          {current.options.map((item, index) => <div key={item}>{index + 1}. {item}</div>)}
        </div>
        <input className="ussd-input" value={input} onChange={e => setInput(e.target.value)} inputMode="numeric" autoComplete="off" autoFocus />
      </>;
    }

    if (step === "provider") {
      return <>
        <div className="ussd-title">{service}</div>
        <p>Continue with this demo service.</p>
      </>;
    }

    if (step === "recipient") {
      return <>
        <div className="ussd-title">{flowNames[service] || "Please Enter Information"}</div>
        <input className="ussd-input" value={input} onChange={e => setInput(e.target.value)} inputMode="tel" autoFocus />
      </>;
    }

    if (step === "name") {
      return <>
        <div className="ussd-title">Please Enter Recipient Name</div>
        <input className="ussd-input" value={input} onChange={e => setInput(e.target.value)} autoFocus />
      </>;
    }

    if (step === "amount") {
      return <>
        <div className="ussd-title">Please Enter Amount</div>
        <input className="ussd-input" type="number" min="1" value={input} onChange={e => setInput(e.target.value)} autoFocus />
      </>;
    }

    if (step === "pin") {
      return <>
        <div className="ussd-title">Please Enter PIN</div>
        <input className="ussd-input" type="password" inputMode="numeric" maxLength={4} value={input} onChange={e => setInput(e.target.value.replace(/\D/g, "").slice(0, 4))} autoFocus />
        <p className="demo-note">Demo PIN: 1234</p>
      </>;
    }

    if (step === "confirm") {
      return <>
        <div className="ussd-title">Confirm Demo Transaction</div>
        <div className="ussd-options">
          Service: {service}<br />
          Mobile: {recipient}<br />
          Name: {recipientName || "DEMO CUSTOMER"}<br />
          Amount: {amount} ETB<br /><br />
          1. Confirm<br />
          2. Cancel
        </div>
        <input className="ussd-input" value={input} onChange={e => setInput(e.target.value)} inputMode="numeric" autoFocus />
      </>;
    }

    if (step === "balance") {
      return <>
        <div className="ussd-title">Account Balance</div>
        <p>Demo Balance: {balance.toLocaleString()} ETB</p>
        <p className="demo-note">Simulation only. Not a live account.</p>
      </>;
    }

    if (step === "statement" || step === "notifications") {
      const shown = step === "notifications"
        ? transactions.filter(tx => tx.recipient === recipient)
        : transactions;

      return <>
        <div className="ussd-title">{step === "notifications" ? "Demo Notifications" : "Mini Statement"}</div>
        {shown.length === 0 ? <p>No demo transactions found.</p> :
          <div className="ussd-options">
            {shown.slice(0, 10).map(tx => <div key={tx.id}>
              {tx.amount} ETB - {tx.recipientName}<br />
              {tx.recipient} - {tx.status}<br /><br />
            </div>)}
          </div>}
      </>;
    }

    if (step === "accountInfo") {
      return <>
        <div className="ussd-title">Account Information</div>
        <p>Demo Account</p>
        <p>Mobile: {recipient || "Not entered"}</p>
      </>;
    }

    if (step === "help") {
      return <>
        <div className="ussd-title">Help Services</div>
        <p>E-Birr Kaafi interface simulation.</p>
        <p>Demo PIN: 1234</p>
      </>;
    }

    if (step === "languageResult") {
      return <>
        <div className="ussd-title">Language Selected</div>
        <p>{service}</p>
      </>;
    }

    if (step === "success") {
      return <>
        <div className="ussd-title success">Demo Transaction Recorded</div>
        <div className="ussd-options receipt">
          E-Birr Kaafi Demo<br /><br />
          Transaction ID:<br />{receipt?.id}<br /><br />
          Recipient: {receipt?.recipientName}<br />
          Mobile: {receipt?.recipient}<br />
          Amount: {receipt?.amount} ETB<br />
          Date: {receipt?.date}<br /><br />
          Status: DEMO ONLY<br />
          No real money transferred.
        </div>
      </>;
    }

    return null;
  }

  const finished = ["balance", "statement", "notifications", "accountInfo", "help", "languageResult", "success"].includes(step);

  return (
    <main className="phone">
      <div className="status-bar">
        <span>6:16</span>
        <div className="status-icons"><span>◈</span><span>◉</span><span>▮ ▮</span><span className="battery">66</span></div>
      </div>

      <header className="top-bar">
        <button aria-label="Notifications" onClick={() => setStep("notifications")}>♧</button>
        <button aria-label="More" onClick={reset}>⋮</button>
      </header>

      <section className="screen">
        <div className="ussd-box">
          {renderContent()}
          {message && <div className="error-message">{message}</div>}
          <div className="button-row">
            {finished ? <>
              <button onClick={goBack}>Back</button>
              <button onClick={reset}>Finish</button>
            </> : <>
              <button onClick={reset}>Cancel</button>
              <span className="line">|</span>
              <button onClick={sendInput}>Send</button>
            </>}
          </div>
        </div>
      </section>

      <footer className="keyboard-tools">
        <span>☻</span><span>▧</span><span>▤</span><span>⚙</span><span>•••</span>
      </footer>

      <div className="keyboard">
        {["1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"].map((line, i) =>
          <div className="keyboard-row" key={i}>
            {line.split("").map(key => <span key={key}>{key}</span>)}
          </div>
        )}
        <div className="keyboard-row last-row">
          <span>!#1</span><span>🌐</span><span>,</span>
          <span className="space-key">English (UK)</span><span>.</span><span>↵</span>
        </div>
      </div>
      <div className="bottom-navigation"><div /></div>
    </main>
  );
}
