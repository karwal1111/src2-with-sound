import React, { useEffect, useRef, useState } from "react";
import "./App.css";
import clickSoundFile from "./assets/click.mp3";

const TOTAL = 10;
const STEP = 360 / TOTAL;

export default function App() {
  const [rings, setRings] = useState(4);
  const [correct, setCorrect] = useState([]);
  const [values, setValues] = useState([]);
  const [victory, setVictory] = useState(false);
  const [hintsLeft, setHintsLeft] = useState(3);

  useEffect(() => {
    generateLock(rings);
  }, [rings]);

  const generateLock = (count) => {
    const code = [];
    const vals = [];
    for (let i = 0; i < count; i++) {
      code.push(Math.floor(Math.random() * 10));
      vals.push(0);
    }
    setCorrect(code);
    setValues(vals);
    setVictory(false);
    setHintsLeft(3);
  };

  const checkVictory = (updated) => {
    if (JSON.stringify(updated) === JSON.stringify(correct)) {
      setVictory(true);
    }
  };

  const useHint = () => {
    if (hintsLeft <= 0) return;

    const updated = [...values];
    for (let i = 0; i < rings; i++) {
      if (updated[i] !== correct[i]) {
        updated[i] = correct[i];
        break;
      }
    }

    setValues(updated);
    setHintsLeft(hintsLeft - 1);
    checkVictory(updated);
  };

  return (
    <div className="app">
      <div className="sidebar">
        <h2>Controls</h2>

        {[2, 3, 4, 5].map((r) => (
          <button key={r} onClick={() => setRings(r)}>
            {r} Rings
          </button>
        ))}

        <button onClick={useHint}>
          Use Hint ({hintsLeft})
        </button>

        <button onClick={() => generateLock(rings)}>
          Reset
        </button>
      </div>

      <div className="main">
        <h1>Mechanical Lock</h1>

        <div className="lockContainer">
          {values.map((val, i) => (
            <Dial
              key={i}
              index={i}
              value={val}
              values={values}
              setValues={setValues}
              correct={correct}
              checkVictory={checkVictory}
            />
          ))}
        </div>

        {victory && <div className="victory">🔓 UNLOCKED</div>}
      </div>
    </div>
  );
}

function Dial({ index, value, values, setValues, correct, checkVictory }) {
  const dialRef = useRef();
  const currentValue = useRef(0);
  const [rotation, setRotation] = useState(0);
  const audio = useRef(new Audio(clickSoundFile));

  useEffect(() => {
    dialRef.current.style.transform = `rotate(${rotation}deg)`;
  }, [rotation]);

  useEffect(() => {
    // Sync rotation when hint changes value
    const diff = value - currentValue.current;
    const newRotation = rotation - diff * STEP;
    setRotation(newRotation);
    currentValue.current = value;
  }, [value]);

  const snapTo = (newValue) => {
    let diff = newValue - currentValue.current;
    if (diff === -9) diff = 1;
    if (diff === 9) diff = -1;

    const newRotation = rotation - diff * STEP;

    setRotation(newRotation);
    currentValue.current = newValue;

    const updated = [...values];
    updated[index] = newValue;
    setValues(updated);
    checkVictory(updated);

    audio.current.currentTime = 0;
    audio.current.play();
  };

  const handleClick = () => {
    let next = (currentValue.current + 1) % 10;
    snapTo(next);
  };

  return (
    <div className="dialWrapper">
      <div className="indicator"></div>

      <div
        className={`dial ${
          value === correct[index] ? "correctRing" : ""
        }`}
        ref={dialRef}
        onClick={handleClick}
      >
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className={`number ${value === i ? "activeNumber" : ""}`}
            style={{
              transform: `rotate(${i * STEP}deg) translateY(-38px)`
            }}
          >
            {i}
          </div>
        ))}
      </div>
    </div>
  );
}