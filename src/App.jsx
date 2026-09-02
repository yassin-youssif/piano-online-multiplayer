import { useState, useEffect } from 'react'
import './App.css'
import { playNoteFromData } from "./utils/midi_handler.js"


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
        const midiInputs = midi.inputs;
        const midiOutputs = midi.outputs;

        midiInputs.forEach((port) => {
            port.onmidimessage = (message) => {
                playNoteFromData(message.data);
            };

        });
    }

    return (
        <>

        </>
    )
}

export default App
