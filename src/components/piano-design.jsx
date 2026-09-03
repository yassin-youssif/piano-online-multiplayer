import "./piano-design.css"
import { keyMap88Key } from "../utils/midi_handler.js"

export function PianoDesign() {

        return (
        <>
            <div className="piano_container">

                {keyMap88Key.map((key, index) => {
                    if (key.length === 2 && keyMap88Key[index+1]?.length === 3) { //If the white note has a black note after it, render the black note as well (child of white note)
                        return (
                            <div className="white_note" key={index}>
                                <p className="key_label">{key.slice(0, -1)}</p>

                                <div className="black_note" key={index+1}>
                                    <p className="key_label">{keyMap88Key[index+1].slice(0, -1)}</p>
                                </div>
                            </div>
                        )

                    } else if (key.length === 2) { //otherwise if the note is a white note, render the white note. black notes are rendered inside the first part, so no need to check for them
                        return (
                            <div className="white_note" key={index}>
                                <p className="key_label">{key.slice(0, -1)}</p>
                            </div>
                        )
                    }

                })}


            </div>

            
        </>
        )
}