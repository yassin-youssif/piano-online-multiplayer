import * as Tone from "tone"

export let isSustained = false;

const piano_sample = new Tone.Sampler({
    urls: {
        C1: "C1.mp3",
        "D#1": "Ds1.mp3",
        "F#1": "Fs1.mp3",
        A1: "A1.mp3",
        C2: "C2.mp3",
        "D#2": "Ds2.mp3",
        "F#2": "Fs2.mp3",
        A2: "A2.mp3",
        C3: "C3.mp3",
        "D#3": "Ds3.mp3",
        "F#3": "Fs3.mp3",
        A3: "A3.mp3",
        C4: "C4.mp3",
        "D#4": "Ds4.mp3",
        "F#4": "Fs4.mp3",
        A4: "A4.mp3",
        C5: "C5.mp3",
        "D#5": "Ds5.mp3",
        "F#5": "Fs5.mp3",
        A5: "A5.mp3",
        C6: "C6.mp3",
        "D#6": "Ds6.mp3",
        "F#6": "Fs6.mp3",
        A6: "A6.mp3",
        C7: "C7.mp3",
        "D#7": "Ds7.mp3",
        "F#7": "Fs7.mp3",
        A7: "A7.mp3",
        
    },
    release: 0.5,
    baseUrl: "https://tonejs.github.io/audio/salamander/",
}).toDestination();

const octaveMap = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const keyMap =[];
for (let i=-1; i<9; i++) {
    for (let j=0; j<octaveMap.length; j++) {
        keyMap.push(`${octaveMap[j]}${i}`);
    }
}
keyMap.push("C9", "Db9", "D9", "Eb9", "E9", "F9", "Gb9", "G9");

export const keyMap88Key = keyMap.slice(21, 109);

let noteSustainQueue = [];

export function playNoteFromData(note_data, transpose=0) {


    if (note_data[0] === 144) {

        Tone.loaded().then(() => {
            piano_sample.triggerAttack(keyMap[note_data[1]+transpose], Tone.now(), note_data[2]/127);
        });
    }

    if (note_data[0] === 128) {
        Tone.loaded().then(() => {
            if (!isSustained) {
                piano_sample.triggerRelease(keyMap[note_data[1]+transpose], undefined, Tone.now(), note_data[2]/127);
            } else {
                noteSustainQueue.push(keyMap[note_data[1]+transpose]);
            }
        
        });
    }

    if (note_data[0] === 176) {
        if (note_data[2] === 127) {
            isSustained = true;
        } else {
            isSustained = false;
            piano_sample.triggerRelease(noteSustainQueue, undefined, Tone.now(), note_data[2]/127);
            noteSustainQueue = [];
        }

    }
}
