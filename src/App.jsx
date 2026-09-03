import { useState, useEffect } from 'react'
import './App.css'
import { playNoteFromData } from "./utils/midi_handler.js"
import { PianoDesign } from "./components/piano-design.jsx"


let midi = null;

function App() {
    const [midi, setMidi] = useState(null);

    
    useEffect(() => {

        function onMIDISuccess(midiAccess) {
            setMidi(midiAccess);
        }

        function onMIDIFailure(message) {
            console.log("Could not access your MIDI devices. " + message);
        }  

        navigator.requestMIDIAccess().then(onMIDISuccess, onMIDIFailure);

    }, []);




    if (midi !== null)
    {
        let midiInputs = midi.inputs;
        let midiOutputs = midi.outputs;

        midiInputs.forEach((port) => {
            port.onmidimessage = (message) => {

                if (message.data[0] === 144 || message.data[0] === 128 || message.data[0] === 176) {
                    playNoteFromData(message.data);
                }
            };

        });
    }

    return (
        <>

            <PianoDesign />

        </>
    )
}

export default App
