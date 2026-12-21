
import { useState } from "react";
import "./App.css";

const menus = {
  home: {
    title: "Welcome to Mobile Money",
    options: [
      "Ebirr Kaafi",
      "Coopay Ebirr",
      "NIB Ebirr",
      "Wegagen Ebirr",
      "AHADU Ebirr"
    ]
  }
};

export default function App() {
  const [page, setPage] = useState("home");
  const [choice, setChoice] = useState("");
  const [service, setService] = useState("");
  const [pin, setPin] = useState("");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");

  function select() {
    if (page === "home") {
      const item = menus.home.options[Number(choice) - 1];
      if (!item) return alert("Choose a valid menu number");

      setService(item);
      setChoice("");
      setPage("service");

    } else if (page === "service") {
      if (choice === "1") setPage("pin");
      else if (choice === "2") setPage("details");
      else if (choice === "3") setPage("home");
      else alert("Choose 1, 2 or 3");

      setChoice("");

    } else if (page === "confirm") {
      if (choice === "1") setPage("success");
      else if (choice === "2") setPage("home");
      else alert("Choose 1 or 2");

      setChoice("");
    }
  }

  function reset() {
    setPage("home");
    setChoice("");
    setService("");
    setPin("");
    setPhone("");
    setAmount("");
    setName("");
  }

  return (
    <div className="screen">
      <div className="topbar">
        <span>Mobile Money</span>
        <span>DEMO</span>
      </div>

      <main className="ussd">

        {page === "home" && <>
          <h2>{menus.home.title}</h2>
          {menus.home.options.map((item, i) =>
            <p key={item}>{i + 1}. {item}</p>
          )}
        </>}

        {page === "service" && <>
          <h2>{service}</h2>
          <p>1. Send Money</p>
          <p>2. Check Details</p>
          <p>3. Back</p>
        </>}

        {page === "pin" && <>
          <h2>Enter Your PIN</h2>
          <input
            type="password"
            maxLength="4"
            value={pin}
            onChange={e =>
              setPin(e.target.value.replace(/\D/g, "").slice(0, 4))
            }
            placeholder="Enter 4-digit PIN"
          />
          <button onClick={() => {
            if (pin !== "1234")
              return alert("Incorrect PIN!");
            setPage("phone");
          }}>
            Continue
          </button>
        </>}

        {page === "phone" && <>
          <h2>Enter Receiver Mobile</h2>
          <input
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="09XXXXXXXX"
          />
          <button onClick={() => {
            if (!/^0[0-9]{9}$/.test(phone))
              return alert("Enter a valid number");
            setPage("amount");
          }}>
            Continue
          </button>
        </>}

        {page === "amount" && <>
          <h2>Enter Amount (ETB)</h2>
          <input
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="Amount"
          />
          <button onClick={() => {
            if (!amount || Number(amount) <= 0)
              return alert("Enter a valid amount");
            setPage("name");
          }}>
            Continue
          </button>
        </>}

        {page === "name" && <>
          <h2>Enter Receiver Name</h2>
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Receiver Name"
          />
          <button onClick={() => {
            if (!name.trim())
              return alert("Enter receiver name");
            setPage("confirm");
          }}>
            Continue
          </button>
        </>}

        {page === "confirm" && <>
          <h2>Are you sure to transfer</h2>

          <h1>ETB {amount}</h1>

          <h2>TO</h2>

          <h1 style={{ fontSize: "25px" }}>
            {name.toUpperCase()}
          </h1>

          <h3>({phone})</h3>

          <p>Reward: 3</p>

          <p>1. Yes</p>
          <p>2. No</p>
        </>}

        {page === "details" && <>
          <h2>Service Details</h2>
          <p>{service}</p>
          <button onClick={reset}>Main Menu</button>
        </>}

        {page === "success" && <>
          <h2>Transaction Successful!</h2>
          <p>You sent to: {name.toUpperCase()}</p>
          <p>Mobile: {phone}</p>
          <p>Amount: {amount} ETB</p>
          <p>Service: {service}</p>
          <button onClick={reset}>Main Menu</button>
        </>}

        {["home", "service", "confirm"].includes(page) && <>
          <input
            value={choice}
            onChange={e => setChoice(e.target.value)}
            placeholder="Enter option number"
          />
          <div className="actions">
            <button onClick={reset}>Cancel</button>
            <button onClick={select}>Send</button>
          </div>
        </>}

      </main>

      <footer>Mobile Money</footer>
    </div>
  );
}
