import { useMemo, useState } from "react";
import { playBlock, playProgression, playScaleRun } from "./audio";
import { CircleOfFifths } from "./components/CircleOfFifths";
import { Panel, PlayButton } from "./components/Panel";
import { Piano } from "./components/Piano";
import { Staff } from "./components/Staff";
import { marksFor } from "./keyboard";
import {
  KEYS,
  PROGRESSIONS,
  buildScale,
  chordWindow,
  comfortableVoicing,
  diatonicChords,
  getKey,
  midi,
  naturalWindow,
  scaleRun,
  spell,
  type KeyId,
} from "./theory";

export function App() {
  const [keyId, setKeyId] = useState<KeyId>("C");
  const key = getKey(keyId);
  const scale = useMemo(() => buildScale(key), [key]);
  const chords = useMemo(() => diatonicChords(key), [key]);
  const run = useMemo(() => scaleRun(key), [key]);
  const tonic = scale[0];
  const pianoRange = naturalWindow(tonic);
  const title = `${spell(tonic)} Major`;

  return (
    <main className="page">
      <header className="masthead">
        <p className="lede">twelve keys, one pattern</p>
        <h1>Major Scale Explorer</h1>
        <p className="subtitle">
          Tap a key to see its major scale on the keyboard and staff, then hear the chords built from it.
        </p>
      </header>

      <CircleOfFifths activeId={keyId} onSelect={setKeyId} />

      <div className="key-row">
        {KEYS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === keyId}
            onClick={() => setKeyId(item.id)}
            className="key-chip"
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="sections">
        <Panel
          title={`${title} — Piano`}
          caption='Gold = tonic (the "home" note) · Teal = the rest of the scale · plain keys are just for reference'
        >
          <Piano
            from={pianoRange.from}
            to={pianoRange.to}
            marks={marksFor(scale, "scale")}
            onPress={(note) => playBlock([note], 0, 0.8)}
          />
          <div className="legend">
            <span>
              <i className="dot dot-tonic" /> Tonic
            </span>
            <span>
              <i className="dot dot-scale" /> Scale note
            </span>
          </div>
        </Panel>

        <Panel
          title={`${title} — Staff`}
          caption="The same eight notes, tonic to tonic, on the treble clef"
          action={<PlayButton label="Play scale" onClick={() => playScaleRun(run.map(midi))} />}
        >
          <div className="staff-scale">
            <Staff notes={run} height={130} />
          </div>
          <p className="formula">{run.map(spell).join(" – ")}</p>
        </Panel>

        <Panel
          title="Diatonic Chords"
          caption="The seven triads built from the scale — tap any row to hear it, with its keyboard shape and notation"
        >
          <div className="chord-list">
            {chords.map((chord) => {
              const range = chordWindow(chord.notes[0]);
              return (
                <button
                  key={chord.degree}
                  type="button"
                  className="chord-row"
                  onClick={() => playBlock(comfortableVoicing(chord.notes))}
                >
                  <div>
                    <div className="chord-title">
                      <span className="gold">{chord.numeral}</span>
                      <span className="muted"> · </span>
                      {chord.fullName}
                    </div>
                    <div className="chord-spelling">{chord.notes.map(spell).join(" – ")}</div>
                  </div>
                  <Piano from={range.from} to={range.to} marks={marksFor(chord.notes, "chord")} size="sm" />
                  <div className="staff-chord">
                    <Staff notes={chord.notes} stacked height={104} />
                  </div>
                </button>
              );
            })}
          </div>
        </Panel>

        <Panel
          title="Common Progressions"
          caption="Familiar patterns built from the chords above — block chords, a pop-style full band, or an arpeggio"
        >
          <div className="prog-grid">
            {PROGRESSIONS.map((progression) => {
              const names = progression.degrees.map((degree) => chords[degree].shortName).join(" – ");
              const voicings = progression.degrees.map((degree) => comfortableVoicing(chords[degree].notes));
              return (
                <div key={progression.label} className="prog-card">
                  <div className="prog-roman">{progression.label}</div>
                  <div className="prog-names">{names}</div>
                  <div className="prog-actions">
                    <PlayButton label="Chords" onClick={() => playProgression(voicings, "chords")} />
                    <PlayButton
                      label="Full band"
                      tone="ghost"
                      onClick={() => playProgression(voicings, "band")}
                    />
                    <PlayButton
                      label="Arpeggio"
                      tone="ghost"
                      onClick={() => playProgression(voicings, "arpeggio")}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
    </main>
  );
}
