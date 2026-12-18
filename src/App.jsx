import { useState, useEffect, useRef } from 'react'
import './App.css'
import { playNoteFromData } from "./utils/midi_handler.js"
import { PianoDesign } from "./components/piano-design.jsx"



function App() {
    const [midi, setMidi] = useState(null);
    const [transpose, setTranspose] = useState(0);
    const [volume, setVolume] = useState(110);

    const activeNotes = useRef(new Map());
    const settingsRef = useRef({volume, transpose});
    settingsRef.current = {volume, transpose};


    const qwertyMap = ["1", "!", "2", "@", "3", "4", "$", "5", "%","6", "^", "7", "8", "*", "9", "(", "0", "q", "Q", "w", "W", "e", "E", "r", "t", "T", "y", "Y", "u", "i", "I", "o", "O", "p", "P", "a", "s", "S", "d", "D", "f", "g", "G", "h", "H", "j", "J", "k", "l", "L", "z", "Z", "x", "c", "C", "v", "V", "b", "B", "n", "m"];
    const qwertyBoverrideMap = ["&", "R", "A", "K", "N"];
    const qwertyEoverrideMap = ["#", ")", "U", "F", "X"];

    const [room] = useState("Lobby");
    const wsRef = useRef(null);

    const [chatMessages, setChatMessages] = useState([]);
    const [isConnected, setIsConnected] = useState(false);
    const [userName, setUserName] = useState("Anonymous"); //might add a feature later to change it
    
    useEffect(() => {

        function onMIDISuccess(midiAccess) {
            setMidi(midiAccess);
        }

        function onMIDIFailure(message) {
            console.log("Could not access your MIDI devices. " + message);
        }  

        if (navigator.requestMIDIAccess) {
            navigator.requestMIDIAccess().then(onMIDISuccess, onMIDIFailure);
        } else {
            alert("MIDI input is not supported in this browser.");
        }


    }, []);


    useEffect(() => {
        function getBaseNote(key) {
            if (qwertyMap.includes(key)) return qwertyMap.indexOf(key) + 36;
            if (qwertyBoverrideMap.includes(key)) return (qwertyBoverrideMap.indexOf(key) * 12) + 47;
            if (qwertyEoverrideMap.includes(key)) return (qwertyEoverrideMap.indexOf(key) * 12) + 40;
            return null;
        }

        function handleKeyDown(event) {
            if (event.repeat || activeNotes.current.has(event.code)) return;
            if (document.querySelector("input") == document.activeElement) return;
            const baseNote = getBaseNote(event.key);
            if (baseNote !== null) {
                const {volume, transpose} = settingsRef.current;

                activeNotes.current.set(event.code, {baseNote, transpose});
                playNoteFromData([144, baseNote, volume], transpose);

                    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                        wsRef.current.send(JSON.stringify({type: "note", data: [144, baseNote, volume]}));
                    }
            }
        }

        function handleKeyUp(event) {
            if (document.querySelector("input") == document.activeElement) return;
            const active = activeNotes.current.get(event.code);
            if (active) {
                playNoteFromData([128, active.baseNote, 64], active.transpose);

                    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                        wsRef.current.send(JSON.stringify({type: "note", data: [128, active.baseNote, 64]}));
                    }

                activeNotes.current.delete(event.code);
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
        };
    }, []);



    useEffect(() => {
        if (midi === null) return;

        midi.inputs.forEach((port) => {
            port.onmidimessage = (message) => {
                if (message.data[0] === 144 || message.data[0] === 128 || message.data[0] === 176) {
                    playNoteFromData(message.data, transpose);

                    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                        wsRef.current.send(JSON.stringify({type: "note", data: Array.from(message.data)}));
                    }
                }
            };
        });
    }, [midi, transpose]);


    

    useEffect(() => {
        
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const ws = new WebSocket(`${protocol}//${window.location.host}/ws?room=${encodeURIComponent(room)}`);
        wsRef.current = ws;

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === "note") {
                playNoteFromData(new Uint8Array(data.data), settingsRef.current.transpose);
            } else if (data.type === "chat") {

                setChatMessages(prev => {
                    const newMessage = `${data.userName}: ${data.data}`;
                    return prev.length >= 100 ? [...prev.slice(1), newMessage] : [...prev, newMessage];
                });
            }
        };

        ws.onopen = () => {
            setIsConnected(true);
        };

        ws.onclose = () => {
            setIsConnected(false);
        };

        return () => {
            ws.close();
        };

    }, [room]);


    

    return (
        <>

            <nav>
                <h1>Piano Online Multiplayer</h1>
            </nav>

            <div className="main_container">
                <div className="sidebar">
                    <div id="controls_container">
                        <div className="button_section">
                            <span>Transpose</span>
                            <div className="button_container">
                                <button className="addminus_button" onClick={() => setTranspose(Math.max(-18, transpose - 1))}>-</button>
                                <span>{transpose}</span>
                                <button className="addminus_button" onClick={() => setTranspose(Math.min(18, transpose + 1))}>+</button> 
                            </div>
                        </div>

                        <div className="button_section">
                            <span>Volume</span>
                            <div className="button_container">
                                <button className="addminus_button" onClick={() => setVolume(Math.max(0, volume - 5))}>-</button>
                                <span>{volume}</span>
                                <button className="addminus_button" onClick={() => setVolume(Math.min(127, volume + 5))}>+</button>
                            </div>
                        </div>
                    </div>

                    <div id="chat_container">

                        <div className="chat_messages">
                            {isConnected ? (

                                chatMessages.map((message, index) => (
                                    <p key={index}>{message}</p>
                                ))
                            ) : (
                                <p>Disconnected from server. Please refresh the page.</p>
                            )}
                        </div>

                        <div className="chat_input_container">
                            <input type="text" placeholder="Type a message..." onKeyDown={(e) => {if (e.key === "Enter") document.querySelector(".send_button").click();}} />
                            <button className="send_button" onClick={() => {
                                const message = document.querySelector("input").value.trim();
                                if (message === "") return;

                                setChatMessages(prev => {
                                    const newMessage = `${userName}: ${message}`;
                                    return prev.length >= 100 ? [...prev.slice(1), newMessage] : [...prev, newMessage];
                                });

                                document.querySelector("input").value = "";

                                if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                                    wsRef.current.send(JSON.stringify({ type: "chat", data: message, userName: userName }));
                                }

                            }}>Send</button>
                        </div>


                    </div>
                </div>
                

                <div className="main_content">
                    <PianoDesign volume={volume} transpose={transpose} wsRef={wsRef} />
                </div>

            </div>

            <footer>
                <p id="copyright">&copy; 2026 Piano Online Multiplayer. All rights reserved.</p>
            </footer>
        </>
        
    )
}

export default App
