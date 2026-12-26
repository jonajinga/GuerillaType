# Music: a subject in six units

Written December 26, 2026, and approved the same day by the coordinating session in the owner's place, as the ninth subject (`plans/stories-and-courses.md`, Part 3). For age 11 and up, with twelve lines, six terms, and six questions to a unit.

## The idea

**One tune goes through all six units, and each word, when it is finished, sounds the tune's next note.** The tune is Frère Jacques, as it is printed for three voices in *Vieilles chansons pour les petits enfants* (Charles-Marie Widor; the pages have no year; Project Gutenberg 42711, pages 18 and 19). It is in G: thirty-two notes, with G, A, B, C, D, E, and a low D, so no note of it is sharp, though the print has the one sharp of the key, and it needs no extra line under the staff. It is a round.

## The units

| Unit | Teaches | The one thing to follow |
| --- | --- | --- |
| 1. Tones | tone and noise; pitch; loud and soft; a rest; a melody | one string, plucked |
| 2. High and low | a shorter part is higher; the letters A to G; half steps, whole steps, and the octave | one longer string, made shorter by a finger |
| 3. Notes on the staff | the clef, put there first; where a note stands, and what its shape says | one note that climbs |
| 4. Beat and measure | beats, measures, and how long a note lasts | one drumbeat |
| 5. Scales, melody, and harmony | a scale; tones together; the round | the tune, then in three voices |
| 6. The instruments | strings, woodwinds, brass, and percussion | the tune, handed on |

A line that draws itself goes under the thing that sounds, in every unit where one is shown to sound; where the picture is a staff, the staff has its place. From Beat and measure on, every picture of the tune has its bars. (Both from the coordinating session, December 26, 2026.)

## The rules

1. **Sources.** How music is written, and what a thing is called, may stand on Karl Gehrkens's *Music Notation and Terminology* of 1914 (Project Gutenberg 19499). How sound behaves needs NASA, the Park Service, or the Library of Congress beside it.
2. **The tune hangs on the count of words.** Each line ends where a phrase ends (after 4, 8, 11, 14, 20, 26, 29, or 32 notes), and the last word to take a note takes the last one. A word may wait instead, with a knock, a drum, a silence, or a note of its own (`story.tune.words`). Change a line, and the count must still come out.
3. **Never late, and never on a wrong key.** The note starts in the frame after the word's last key. A new note ends the one before it softly. The strings are worked out before the first key.
4. **With the sounds off nothing is prepared:** `story/tune.js` is not loaded.
5. **One table of pitches** (`PITCH` in `src/assets/js/story/tune.js`) for the sound, the drawing, and the gate. A lone letter from A to G sounds the pitch that the staff shows.
6. Everything true with the sounds off. The tune is never the only sign of anything.
7. Where Waves (Physics) has said it, the unit does not say it again.
