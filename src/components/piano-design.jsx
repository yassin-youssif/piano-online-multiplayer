import "./piano-design.css"
import { keyMap88Key } from "../utils/midi_handler.js"
import { playNoteFromData } from "../utils/midi_handler.js"
import { useRef } from 'react';

export function PianoDesign({volume, transpose, wsRef}) {

    const activeMouseNote = useRef(null);

    function startNote(e, baseNote) {
        e.stopPropagation();
        e.preventDefault();

        //stopNote(e);
        // might add an option later to make optional enable/disable glissando  option (with onMouseLeave), but for current free plan cloudflare limits, keep off

        activeMouseNote.current = {baseNote, transpose};
        playNoteFromData([144, baseNote, volume], transpose);

        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({type: "note", data: [144, baseNote, volume]}));
        }
    }

    function stopNote(e) {
        if (e) e.stopPropagation();
        if (activeMouseNote.current) {
            const {baseNote, transpose: playedTranspose} = activeMouseNote.current;
            playNoteFromData([128, baseNote, 64], playedTranspose);

            if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify({type: "note", data: [128, baseNote, 64]}));
            }

            activeMouseNote.current = null;
        }
    }


        return (
        <>
            <div className="piano_container">

                {keyMap88Key.map((key, index) => {
                    if (key.length === 2 && keyMap88Key[index+1]?.length === 3) { //If the white note has a black note after it, render the black note as well (child of white note)
                        return (
                            <div className="white_note" key={index} onMouseDown={(e) => startNote(e, index+21)} onMouseUp={stopNote}>
                                {/*<p className="key_label">{key.slice(0, -1)}</p>*/}

                                <div className="black_note" key={index+1} onMouseDown={(e) => startNote(e, index+22)} onMouseUp={stopNote}>
                                    {/*<p className="key_label">{keyMap88Key[index+1].slice(0, -1)}</p> */}
                                </div>
                            </div>
                        )

                    } else if (key.length === 2) { //otherwise if the note is a white note, render the white note. black notes are rendered inside the first part, so no need to check for them
                        return (
                            <div className="white_note" key={index} onMouseDown={(e) => startNote(e, index+21)} onMouseUp={stopNote}>
                                {/*<p className="key_label">{key.slice(0, -1)}</p>*/}
                            </div>
                        )
                    }

                
                })}


            </div>

            
        </>
        )
}