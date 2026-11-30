import { useState } from "react";
import "./PasswordGenerator.scss";

const CHAR_SETS = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
};

function createPassword(
  length: number,
  upper: boolean,
  lower: boolean,
  numbers: boolean,
  symbols: boolean,
): string {
  let pool = "";
  if (upper) pool += CHAR_SETS.uppercase;
  if (lower) pool += CHAR_SETS.lowercase;
  if (numbers) pool += CHAR_SETS.numbers;
  if (symbols) pool += CHAR_SETS.symbols;

  if (!pool) return "";

  const randomValues = new Uint32Array(length);
  window.crypto.getRandomValues(randomValues);

  let generated = "";
  for (let i = 0; i < length; i++) {
    generated += pool[randomValues[i] % pool.length];
  }
  return generated;
}

export default function PasswordGenerator() {
  const [length, setLength] = useState<number>(16);
  const [includeUpper, setIncludeUpper] = useState<boolean>(true);
  const [includeLower, setIncludeLower] = useState<boolean>(true);
  const [includeNumbers, setIncludeNumbers] = useState<boolean>(true);
  const [includeSymbols, setIncludeSymbols] = useState<boolean>(false);

  const [password, setPassword] = useState<string>(() =>
    createPassword(16, true, true, true, false),
  );
  const [copied, setCopied] = useState<boolean>(false);

  const updatePassword = (
    newLen = length,
    newUpper = includeUpper,
    newLower = includeLower,
    newNumbers = includeNumbers,
    newSymbols = includeSymbols,
  ) => {
    setPassword(
      createPassword(newLen, newUpper, newLower, newNumbers, newSymbols),
    );
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeTypes = [
    includeUpper,
    includeLower,
    includeNumbers,
    includeSymbols,
  ].filter(Boolean).length;
  let strengthScore = 0;
  if (password.length > 0) {
    if (length < 8 || activeTypes === 1) strengthScore = 1;
    else if (length < 12 || activeTypes === 2) strengthScore = 2;
    else if (length < 16 || activeTypes === 3) strengthScore = 3;
    else strengthScore = 4;
  }

  const strengthLabels = ["INGET", "SVAGT", "MEDEL", "STARKT", "MYCKET STARKT"];

  return (
    <main className="pg-wrapper">
      <section className="pg-card">
        <div className="pg-display">
          <output>{password || "Välj minst ett alternativ"}</output>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!password}
            aria-label="Kopiera lösenord"
          >
            {copied ? "Kopierat!" : "Kopiera"}
          </button>
        </div>

        <div className="pg-strength">
          <div className="pg-bars">
            {[1, 2, 3, 4].map((level) => (
              <span
                key={level}
                className={strengthScore >= level ? "active" : ""}
              />
            ))}
          </div>
          <span className="pg-strength-label">
            {strengthLabels[strengthScore]}
          </span>
        </div>

        <div className="pg-slider">
          <label htmlFor="length-slider">
            Längd: <strong>{length}</strong>
          </label>
          <input
            id="length-slider"
            type="range"
            min={6}
            max={32}
            value={length}
            onChange={(e) => {
              const val = Number(e.target.value);
              setLength(val);
              updatePassword(
                val,
                includeUpper,
                includeLower,
                includeNumbers,
                includeSymbols,
              );
            }}
          />
        </div>

        <div className="pg-options">
          <div>
            <input
              id="upper"
              type="checkbox"
              checked={includeUpper}
              onChange={(e) => {
                const checked = e.target.checked;
                setIncludeUpper(checked);
                updatePassword(
                  length,
                  checked,
                  includeLower,
                  includeNumbers,
                  includeSymbols,
                );
              }}
            />
            <label htmlFor="upper">Inkludera versaler</label>
          </div>

          <div>
            <input
              id="lower"
              type="checkbox"
              checked={includeLower}
              onChange={(e) => {
                const checked = e.target.checked;
                setIncludeLower(checked);
                updatePassword(
                  length,
                  includeUpper,
                  checked,
                  includeNumbers,
                  includeSymbols,
                );
              }}
            />
            <label htmlFor="lower">Inkludera gemener</label>
          </div>

          <div>
            <input
              id="numbers"
              type="checkbox"
              checked={includeNumbers}
              onChange={(e) => {
                const checked = e.target.checked;
                setIncludeNumbers(checked);
                updatePassword(
                  length,
                  includeUpper,
                  includeLower,
                  checked,
                  includeSymbols,
                );
              }}
            />
            <label htmlFor="numbers">Inkludera siffror</label>
          </div>

          <div>
            <input
              id="symbols"
              type="checkbox"
              checked={includeSymbols}
              onChange={(e) => {
                const checked = e.target.checked;
                setIncludeSymbols(checked);
                updatePassword(
                  length,
                  includeUpper,
                  includeLower,
                  includeNumbers,
                  checked,
                );
              }}
            />
            <label htmlFor="symbols">Inkludera symboler</label>
          </div>
        </div>

        <button
          type="button"
          className="pg-generate-btn"
          onClick={() => updatePassword()}
        >
          Generera lösenord
        </button>
      </section>
    </main>
  );
}
