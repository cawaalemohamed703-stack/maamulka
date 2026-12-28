
import React, { useEffect, useState } from "react";
import "./App.css";

const DEMO_PIN = "1234";
const TRANSACTION_KEY = "ebirr-demo-transactions";
const BALANCE_KEY = "ebirr-demo-balance";

const MAIN_OPTIONS = [
  "Ebirr Kaafi",
  "Coopay Ebirr",
  "NIB Ebirr",
  "Wegagen Ebirr",
  "AHADU Ebirr",
];

const KAAFI_OPTIONS = [
  "Send Money",
  "Buy Airtime",
  "Buy Package",
  "Pay Bill",
  "Cash In",
  "Cash Out",
  "Bank Transfer",
  "Merchant Payment",
  "Check Balance",
  "Mini Statement",
  "More Services",
];

const MORE_OPTIONS = [
  "Receive Money",
  "Electricity Payment",
  "Water Payment",
  "School Fee",
  "Account Information",
  "Help",
];

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? fallback : JSON.parse(saved);
  } catch {
    return fallback;
  }
}

export default function App() {
  const [page, setPage] = useState("main");
  const [step, setStep] = useState("menu");
  const [input, setInput] = useState("");

  const [service, setService] = useState("");
  const [mobile, setMobile] = useState("");
  const [receiverName, setReceiverName] = useState("");
  const [amount, setAmount] = useState("");

  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  const [balance, setBalance] = useState(() =>
    readStorage(BALANCE_KEY, 15450)
  );

  const [transactions, setTransactions] = useState(() =>
    readStorage(TRANSACTION_KEY, [])
  );

  const options =
    page === "main"
      ? MAIN_OPTIONS
      : page === "more"
      ? MORE_OPTIONS
      : KAAFI_OPTIONS;

  useEffect(() => {
    localStorage.setItem(BALANCE_KEY, JSON.stringify(balance));
  }, [balance]);

  useEffect(() => {
    localStorage.setItem(
      TRANSACTION_KEY,
      JSON.stringify(transactions)
    );
  }, [transactions]);

  function clearFields() {
    setInput("");
    setService("");
    setMobile("");
    setReceiverName("");
    setAmount("");
    setError("");
    setReceipt(null);
  }

  function resetHome() {
    setPage("main");
    setStep("menu");
    clearFields();
  }

  function goToPage(nextPage) {
    setPage(nextPage);
    setStep("menu");
    setInput("");
    setError("");
  }

  function goBack() {
    setError("");
    setInput("");

    if (step === "success") {
      resetHome();
      return;
    }

    if (step === "confirm") {
      setStep("pin");
      return;
    }

    if (step === "pin") {
      setStep("amount");
      return;
    }

    if (step === "amount") {
      setStep(service === "Send Money" ? "name" : "mobile");
      return;
    }

    if (step === "name") {
      setStep("mobile");
      return;
    }

    if (step !== "menu") {
      setStep("menu");
      return;
    }

    if (page === "more") {
      goToPage("kaafi");
    } else if (page === "kaafi") {
      goToPage("main");
    } else {
      resetHome();
    }
  }

  function chooseService(selected) {
    setService(selected);
    setInput("");
    setError("");
    setMobile("");
    setReceiverName("");
    setAmount("");
    setReceipt(null);

    if (selected === "Check Balance") {
      setStep("balance");
    } else if (selected === "Mini Statement") {
      setStep("statement");
    } else if (selected === "Help") {
      setStep("help");
    } else if (selected === "Account Information") {
      setStep("account");
    } else {
      setStep("mobile");
    }
  }

  function sendInput() {
    setError("");

    if (step === "menu") {
      const number = Number(input.trim());

      if (
        !Number.isInteger(number) ||
        number < 1 ||
        number > options.length
      ) {
        setError("Invalid selection. Please try again.");
        return;
      }

      const selected = options[number - 1];
      setInput("");

      if (page === "main") {
        if (selected === "Ebirr Kaafi") {
          goToPage("kaafi");
        } else {
          chooseService(selected);
        }
        return;
      }

      if (page === "kaafi" && selected === "More Services") {
        goToPage("more");
        return;
      }

      chooseService(selected);
      return;
    }

    if (step === "mobile") {
      const value = input.trim();

      if (!/^[0-9]{9,15}$/.test(value)) {
        setError("Please enter a valid mobile number.");
        return;
      }

      setMobile(value);
      setInput("");

      if (service === "Send Money") {
        setStep("name");
      } else {
        setStep("amount");
      }
      return;
    }

    if (step === "name") {
      if (!input.trim()) {
        setError("Please enter receiver name.");
        return;
      }

      setReceiverName(input.trim().toUpperCase());
      setInput("");
      setStep("amount");
      return;
    }

    if (step === "amount") {
      const value = Number(input);

      if (!Number.isFinite(value) || value <= 0) {
        setError("Please enter a valid amount.");
        return;
      }

      if (value > balance) {
        setError("Insufficient demo balance.");
        return;
      }

      setAmount(String(value));
      setInput("");
      setStep("pin");
      return;
    }

    if (step === "pin") {
      if (input !== DEMO_PIN) {
        setError("Incorrect PIN. Please try again.");
        setInput("");
        return;
      }

      setInput("");
      setStep("confirm");
      return;
    }

    if (step === "confirm") {
      if (input.trim() === "2") {
        resetHome();
        return;
      }

      if (input.trim() !== "1") {
        setError("Enter 1 to confirm or 2 to cancel.");
        return;
      }

      const newReceipt = {
        id: "DEMO-" + Date.now(),
        service,
        mobile,
        receiverName: receiverName || "DEMO CUSTOMER",
        amount: Number(amount),
        date: new Date().toLocaleString(),
        status: "DEMO ONLY",
      };

      setTransactions((old) => [newReceipt, ...old]);
      setBalance((old) => old - Number(amount));
      setReceipt(newReceipt);
      setInput("");
      setStep("success");
    }
  }

  function getTitle() {
    if (step === "menu") {
      if (page === "main") return "Welcome to Ebirr Service";
      if (page === "more") return "More Services";
      return "Welcome to Ebirr Kaafi";
    }

    const titles = {
      mobile: "Please Enter Mobile",
      name: "Please Enter Receiver Name",
      amount: "Please Enter Amount",
      pin: "Please Enter PIN",
      confirm: "Confirm Transaction",
      balance: "Your Account Balance",
      statement: "Mini Statement",
      success: "Transaction Receipt",
      help: "Ebirr Help",
      account: "Account Information",
    };

    return titles[step] || "Ebirr Kaafi";
  }

  function renderDetails() {
    if (step === "menu") {
      return (
        <div className="menu-list">
          {options.map((option, index) => (
            <div key={option}>
              {index + 1}. {option}
            </div>
          ))}
        </div>
      );
    }

    if (step === "confirm") {
      return (
        <div className="details">
          Service: {service}
          <br />
          Mobile: {mobile}
          <br />
          Name: {receiverName || "DEMO CUSTOMER"}
          <br />
          Amount: {amount} ETB
          <br />
          <br />
          1. Confirm
          <br />
          2. Cancel
        </div>
      );
    }

    if (step === "balance") {
      return (
        <div className="balance-value">
          {balance.toLocaleString()} ETB
          <p className="small-note">Demo balance only.</p>
        </div>
      );
    }

    if (step === "statement") {
      if (transactions.length === 0) {
        return <p>No transactions available.</p>;
      }

      return (
        <div className="statement-list">
          {transactions.slice(0, 8).map((tx) => (
            <div className="statement-item" key={tx.id}>
              <strong>{tx.receiverName}</strong>
              <br />
              {tx.mobile}
              <br />
              {tx.amount} ETB
              <br />
              {tx.date}
            </div>
          ))}
        </div>
      );
    }

    if (step === "success") {
      return (
        <div className="receipt">
          <strong>E-Birr Kaafi Demo</strong>
          <hr />
          Reference: {receipt?.id}
          <br />
          Receiver: {receipt?.receiverName}
          <br />
          Mobile: {receipt?.mobile}
          <br />
          Amount: {receipt?.amount} ETB
          <br />
          Date: {receipt?.date}
          <br />
          <br />
          <strong>DEMO ONLY</strong>
          <br />
          No real money transferred.
        </div>
      );
    }

    if (step === "account") {
      return <p>This is a demo account.</p>;
    }

    if (step === "help") {
      return <p>E-Birr Kaafi demonstration service.</p>;
    }

    return null;
  }

  const needsInput = [
    "menu",
    "mobile",
    "name",
    "amount",
    "pin",
    "confirm",
  ].includes(step);

  return (
    <main className="phone">
      <div className="status-bar">
        <span className="clock">
          {new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>

        <div className="status-right">
          <span>◈</span>
          <span>⌁</span>
          <span>▮ ▮</span>
          <span className="battery">66</span>
        </div>
      </div>

      <header className="toolbar">
        <button type="button" aria-label="Search">⌕</button>
        <button type="button" aria-label="More">⋮</button>
      </header>

      <section className="dark-background">
        <div className="ussd-dialog">
          <h2>{getTitle()}</h2>

          {renderDetails()}

          {needsInput && (
            <input
              className="ussd-input"
              type={step === "pin" ? "password" : "text"}
              inputMode="text"
              autoComplete="off"
              value={input}
              maxLength={step === "pin" ? 4 : undefined}
              onChange={(event) => {
                const value = event.target.value;

                setInput(
                  step === "pin"
                    ? value.replace(/\D/g, "").slice(0, 4)
                    : value
                );

                setError("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  sendInput();
                }
              }}
              aria-label={getTitle()}
            />
          )}

          {error && <p className="error-message">{error}</p>}

          {step === "pin" && (
            <p className="small-note">Demo PIN: 1234</p>
          )}

          <div className="dialog-actions">
            <button type="button" onClick={goBack}>
              Cancel
            </button>

            <span className="action-divider" />

            <button
              type="button"
              onClick={step === "success" ? resetHome : sendInput}
            >
              {step === "success" ? "OK" : "Send"}
            </button>
          </div>
        </div>
      </section>

      <div className="bottom-bar">
        <div />
      </div>
    </main>
  );
}
