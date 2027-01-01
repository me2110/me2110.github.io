# ME2110 language and style guide

This guide is the standard for all student-facing text in ME2110: the online manual, the Training Tasks, the Logic Sandbox, the State Builder and the design tools. It adapts the ME1670 language guide and teaching app style guide to mechatronics. Run `python3 manual/style/language_check.py <file>` before review.

The readers are Georgia Tech sophomores. They are capable adults who have not yet learned to write or speak as engineers. The text models that language.

## The standard

Every sentence is information-rich, specific, unambiguous and actionable.

1. **Name the part, signal or quantity.** Use the term printed on the board, in the datasheet or in the library: normally closed contact, duty cycle, D-shaft, return spring.
2. **State the quantity and unit.** "The input reads 0 V," not "the input goes low." "Pull force increases from 0.83 N to 5.5 N," not "it gets stronger."
3. **Use a precise verb.** Energize, command, return, measure, calibrate, seal, verify, isolate, replace.
4. **Give the reason when it changes a decision.** "Use the NC contact for any switch that stops motion, because a cut wire then stops the motor."
5. **Define a term where it first appears, in the same sentence.** "GND (ground) is the 0 V reference for every circuit." Pair it with a figure or animation.
6. **Use one term for one thing.** The name in the text matches the name in the figure, the table, the control and the code.
7. **Cut filler words.** Really, very, simply, just, basically, easy.
8. **Precise does not mean long.** Prefer "use" to "utilize." Aim for 20 words or fewer per sentence and one or two sentences per caption.
9. **Do not overclaim.** Write "can damage the sensor" unless it always does. Label an estimate as an estimate. Label anything not tested on hardware.
10. **State the information, not a rhetorical question.** Quiz and reflection prompts still ask.

The program, the library and the sensors do not know, want, see or decide anything. State what they read, store, compare, return or command. "Read, decide, act" is the one exception: it names the three steps of `loop()`.

## Headings

A heading names the engineering topic. It is a noun phrase or a gerund phrase in sentence case, and it makes sense in a table of contents without the page around it.

| Instead of | Write |
|---|---|
| Where power comes from | Understanding power and signals |
| Three connections that destroy parts | Wiring faults that damage components |
| Stopping the robot | Emergency stop |
| Why closed reads as 1 | Pull-up resistors and input logic |
| What happens without it | Level detection compared with edge detection |
| Use it to release, not to lift | Solenoid-actuated release mechanisms |
| Tell the threads apart | Thread identification |
| Why it is built this way | Design rationale |
| Watch a robot live | Live telemetry |
| Try it | The name of the model, such as "Loop timing budget" |

- No heading starts with what, why, where, when or who. "How a robot works" is the one exception.
- No heading uses it, this or that in place of the subject.
- Procedures use a verb and its object: "Install the software," "Upload the first sketch."
- A troubleshooting entry states the symptom as it is observed: "The LIDAR returns -1."

## Reader level

- The opening chapters assume no knowledge of inputs, outputs, voltage levels or terminal names. Define input and output before any terminal name such as DO1.
- Introduce a concept in this order: definition, figure or animation, values, code.
- Direct instructions use the imperative. Avoid "you" and "your."
- Write for adults. No jokes in warnings, no talking down, no invented encouragement.

## Everyday comparisons

Give the engineering value first, then compare it with an object or activity the reader knows. The comparison never replaces the number or the unit.

1. Match the quantity: a force to a weight, a torque to a weight at a distance, a pressure to a familiar pressure.
2. Calculate it. Stay within about 20%, and name the size of the object.
3. Compare each new quantity once, where it first appears or where it decides something.
4. Give U.S. units beside SI for loads: 170 N (38 lbf).
5. Keep comparisons out of tables, drawings, rubrics and grading text.

| Quantity | Everyday comparison | Check |
|---|---|---|
| 0.83 N (3 oz) | The weight of a 3 oz Kit Kat | 3 oz weighs 0.83 N |
| 6 N (1.3 lbf) | The weight of a full 20 oz bottle of soda | 0.59 kg and the bottle weigh 6.0 N |
| 102 N (23 lbf) | The weight of a packed carry-on bag | 10 kg weighs 98 N |
| 170 N (38 lbf) | The weight of a full 5 gallon water bottle | 19 kg weighs 186 N, 9% high |
| 18 oz-in (0.13 N·m) | A 3 oz Kit Kat at the end of a 6 in ruler | 3 oz × 6 in |
| 36 oz-in (0.25 N·m) | A 3 oz Kit Kat at the end of a 12 in ruler | 3 oz × 12 in |
| 100 psi (0.69 MPa) | The pressure in a road bicycle tire | Typical range is 80 to 120 psi |

Add a row when a page needs a new one, with the calculation in the last column.

## Terms

| Instead of | Write |
|---|---|
| computer, brain (for the Teensy) | microcontroller |
| Arduino (for the hardware) | Teensy 4.1, or the driver board |
| program, code (for the uploaded file) | sketch |
| one time through loop() | one pass of `loop()` |
| the switch is on or off | the switch is closed or open, pressed or released |
| turned on (a coil) | energized |
| fires the solenoid | energizes the solenoid |
| the wire goes to | the wire connects to |
| plug in the wrong way | reversed or swapped connections, with the terminal names |
| the number, the value it gives | the reading, or the return value |
| works all the time, no matter what | independent of loop time, or the condition that applies |
| freezes, stuck in delay() | blocks, blocked by `delay()` |
| at the same time (tasks) | concurrently, or in parallel |
| several things at once | non-blocking timing, concurrent tasks |
| ways out of a state | exit conditions, transitions |
| jumpy, jittery reading | noise, with its amplitude |
| flickers | switches repeatedly |
| gap between two thresholds | hysteresis band |
| pushes out, pulls in (a cylinder) | extends, retracts |
| gets weaker each time | force decreases, with values per stroke |
| ring | sealing ring at first use, then ring |
| line up | align |
| gap | clearance, unless it names a leak path |
| check that it works | verify, with the expected reading |
| the big one, the small one | the part name or size: ¼ in plunger solenoid |

Library functions, terminal names and Arduino IDE commands keep their exact spelling. Add a row when the instructor corrects a term, and add the pattern to `language_check.py` in the same change.

## Definitions

The online manual reads this table when it is built. Selecting an underlined term in the manual opens its definition. Each chapter underlines the first use of a term, except in the chapter that teaches it. Keep each definition to one or two sentences and define it without other undefined terms. The last column is the id of the chapter that teaches the term.

| Term | Also underlined | Definition | Chapter |
|---|---|---|---|
| Microcontroller | | A single-chip computer that runs one program and connects directly to sensors and motors. The kit uses the Teensy 4.1. | start |
| Driver board | | The circuit board that holds the Teensy and switches 12 V power to the motors, solenoids and valves. | board |
| Input | | A component or terminal that sends information to the Teensy, such as a switch or a distance sensor. | start |
| Output | | A component or terminal that receives power from the driver board, such as a motor, solenoid or valve. | start |
| Sketch | | An Arduino program. Its setup() function runs once, and its loop() function repeats until power is removed. | upload |
| Pass of loop() | every pass, each pass, one pass, same pass, single pass, next pass | One execution of loop(). The Teensy completes thousands of passes per second when no statement in the sketch blocks. | loop |
| Serial Monitor | | The Arduino IDE window that displays text sent by the Teensy over USB. | upload |
| GND | ground | The 0 V reference and return path for every circuit on the driver board. | safety |
| Digital signal | digital output | A signal or output with only two states: HIGH or LOW, on or off. | board |
| Analog signal | analog | A signal that can have any voltage in a range, here 0 to 3.3 V. | board |
| Limit switch | | A switch that a mechanism presses when it reaches a set position. | switches |
| COM | | The common terminal of a switch. It connects to NC while the switch is released and to NO while it is pressed. | switches |
| NO | normally open | Normally open: a contact that is open while the switch is released and closed while it is pressed. | switches |
| NC | normally closed | Normally closed: a contact that is closed while the switch is released and open while it is pressed. | switches |
| Pull-up resistor | pull-up | A resistor that connects an input pin to 3.3 V, so the pin reads HIGH while its circuit is open. | switches |
| Hard stop | mechanical stop | A rigid part that ends the travel of a mechanism and carries the load of the impact. | switches |
| Contact bounce | switch bounce, bounce | Repeated opening and closing of metal contacts for a few milliseconds when a switch changes state. | debounce |
| Debouncing | debounce, debounced | Filtering of contact bounce, so one press of a switch registers once. | debounce |
| Debounce window | | The time a reading must remain constant before it is accepted. ME2110 uses 15 ms. | debounce |
| Rising edge | | The single pass of loop() in which a reading changes from 0 to 1. | edge |
| Falling edge | | The single pass of loop() in which a reading changes from 1 to 0. | edge |
| Potentiometer | | A sensor that converts the angle of a shaft to a voltage. | potentiometer |
| Wiper | | The moving contact of a potentiometer. Its voltage is proportional to the shaft angle. | potentiometer |
| Voltage divider | | Two resistances in series between a supply and GND. The voltage between them depends on their ratio. | potentiometer |
| Encoder | | A sensor that measures rotation by counting pulses. Two channels give the direction. | encoder |
| Interrupt | | A signal that pauses loop() for a few microseconds, runs one function and returns. | encoder |
| Ultrasonic sensor | | A sensor that measures distance from the travel time of a sound pulse. | ultrasonic |
| LIDAR | | A sensor that measures distance from the travel time of an infrared light pulse. | lidar |
| Moving average | | The average of the most recent readings. It reduces noise and adds a delay. | smooth |
| Noise | noisy | Random variation in a reading while the measured quantity is constant. | smooth |
| Threshold | | The value a reading is compared with to make a decision. | hysteresis |
| Hysteresis | | The use of two thresholds, one to switch on and one to switch off, so noise does not switch an output repeatedly. | hysteresis |
| PWM | pulse-width modulation | Pulse-width modulation: switching a supply on and off rapidly. The fraction of time it is on sets the average voltage. | motors |
| Duty cycle | | The fraction of each PWM cycle that is on. A speed value of 128 gives a duty cycle of about 50%. | motors |
| Deadband | | The range of low speed values at which a motor does not turn, because its torque cannot overcome friction. | motors |
| Gear ratio | | Motor speed divided by output shaft speed. A higher ratio gives a lower output speed and a higher torque. | motors |
| L298 | | The motor driver chip on the board. It sets the direction and average voltage of motors M1 and M2. | motors |
| MOSFET | | A transistor used as an electronic switch. Four of them switch 12 V power for outputs DO1 to DO4. | solenoids |
| Solenoid | | A coil of wire that pulls a steel plunger when current flows through it. | solenoids |
| Plunger | | The steel rod that moves into the coil of a solenoid. | solenoids |
| Energize | energized, energizes | To supply current to a coil, which creates a magnetic field. | solenoids |
| Stroke | strokes | The travel of a cylinder rod or solenoid plunger from one end to the other. | pneumatics |
| psi | | Pounds per square inch, a unit of pressure. 100 psi is about 7 bar. | pneumatics |
| G thread | | A parallel pipe thread, also called BSPP. A ring under the hex makes the seal, never tape. | pneu-build |
| NPT | | A tapered pipe thread. Tape between the threads makes the seal. | pneu-build |
| Push-to-connect | | A fitting that grips and seals a tube when the tube is inserted fully. | pneu-build |
| Competition mode | | A library setting that enables the outputs only while the track circuit is closed. | outputs-gate |
| Track circuit | track input | The circuit on connector #1. The competition track closes it for the duration of the match. | outputs-gate |
| Non-blocking | | Describes code that never waits. It compares elapsed time on each pass, so other tasks continue to run. | timing |
| State machine | | A program structure that divides a task into named states. One state is active at a time, and a condition triggers each change. | statemachine |
| Timeout | | A time limit that ends a state when the expected event does not occur. | timeouts |
| Telemetry | | Data sent from a running robot to the Logic Sandbox over USB. | telemetry-live |
| SPI | | Serial peripheral interface, a four-wire digital connection for sensors. | spi |

## Fixed names and rulings

- Always "the #3 Power Switch." It is the emergency stop.
- Switch #5 is disconnected and has no effect.
- Debounce window: 15 ms.
- G (BSPP) threads seal on a ring and never take tape. Only the 1/4 NPT valve ports take tape. Never write a general rule about tape.
- 6 mm tubing is blue (`#2e8fd6`). 4 mm tubing is black (`#23282e`).
- The needle valve may be shown, but always with its risk: it vents air to create the proportional drop in pressure, so the tank empties sooner.
- Do not name specific competition tasks. Robots are powered and plugged into the track in setup.
- Write "identify a trade-off." Present options and their trade-offs, not one approved design.

## Instructor's voice

Precision applies to the engineering. It is not a reason to remove personality the instructor wrote. Keep the instructor's own terms and encouragement as written, and correct only the technical part of the sentence. Never add encouragement, jokes or slang in the instructor's name.

## Look

1. **The drawing is the hero.** The interface is neutral. Color belongs to wires, signals and parts.
2. **Flat and quiet.** No gradients and no decorative shadows. Hairline dividers instead of boxes inside boxes. One dark primary button per view.
3. **Feedback sits where the work is,** directly below or on the figure, right after the action.
4. **Forgiving.** No `alert()`, `confirm()` or `prompt()`. Act immediately and offer a reset.

| Wire or signal | Color |
|---|---|
| Supply (3.3 V and 12 V) | Red `#c0392b` |
| GND | Black `#222222` |
| Digital signal | Green `#27ae60` |
| Analog signal | Purple `#8e44ad` |

- Correct is green and wrong is red. Always add a word or symbol, so color is never the only cue.
- Type: Roboto Flex for text and Roboto Mono for code, with a system fallback. Tabular numerals on any value that changes.
- Sentence case everywhere. No all-caps labels, no middle-dot separators, no arrows added to buttons.
- A control names its action: "Next pass," "Refill the tank." The hint line states what the control does.
- Respect `prefers-reduced-motion`. Every animation has a pause control and gives its result as text.
- No en or em dashes. No exclamation points outside the instructor's own encouragement.

## Animated figures

The manual must take no effort to operate. The limit switch figure in the Switches chapter is the pattern.

1. **Teach one idea in each figure.** Move a second idea to its own figure or to the text.
2. **Give the figure one Play button.** Leave out sliders, option panels, view controls and numbered legends.
3. **Show the mistake and the correct version together.** Run both from the same button, with the same motion.
4. **Show the quantity that matters as a line that grows.** Mark the limit on the line, and put the value beside it.
5. **State the result in one short sentence** under each picture, such as "The switch is damaged."
6. **Keep the text above the figure to three or four sentences,** and the caption to what the marks mean.
7. **Draw mechanisms in the plywood finish with dark outlines,** the same as the Mechanical concepts page.

## Before and after

| Before | After |
|---|---|
| The Teensy is far too weak to power a motor. | A Teensy pin supplies a 3.3 V signal and cannot supply the current a motor needs. |
| Wire color proves nothing. | Wire color does not identify a terminal. |
| The rod stays out only while the output is on. | The rod stays extended only while the output is on. |
| Close to home, the force climbs quickly and the large solenoid is stronger. | Below 8 mm of extension the force increases sharply, and the 11 mm plunger pulls harder. |

## Review

1. Run `python3 manual/style/language_check.py <file>`. Fix every ERROR. Read every REVIEW line and keep it only if the word carries information.
2. Read the table of contents alone. Every title must name its topic.
3. Read each sentence and ask: which part, how much, in what unit, and what does the student do with it?
4. Check every number against the datasheet, the library source or the bill of materials.
5. Check that each term is defined at first use and stays the same through the page.
6. Check the arithmetic of every everyday comparison.
