import type { BlogEntry } from './types';

const blog: BlogEntry = {
	id: '39',
	numericId: 39,
	slug: 'christmas-show-2026',
	title: 'Electronics made easy: building a Christmas show with Claude 🎄',
	description:
		'For my yearly Christmas project with microcontrollers I built a Christmas show on an Arduino Uno, together with Claude. I came up with the ideas, and the agent drew the wiring diagram, wrote all the code and answered every question I had, like how you actually choose a resistor. In this blog I explain how easy and fun this made it, and why I think anyone can now build projects like this and learn about electronics along the way.',
	date: '2026-12-13',
	tags: ['development', 'innovation', 'lifestyle'],
	link: 'https://vonkprogramming.nl/blogs/christmas-show-2026',
	images: [
		'/assets/images/blogs/christmas-show/christmas-show.webp',
		'/assets/images/blogs/christmas-show/workflow.webp',
		'/assets/images/blogs/christmas-show/wiring-diagram.webp',
	],
	content: `
[Image: An Arduino Uno with six coloured LEDs, three beepers for melody, harmony and bass, a small OLED screen saying Wesołych Świąt and a button for the next song]

## A yearly Christmas project

I have been playing around with microcontrollers for quite a while now (I wrote about it in my blog about IoT as a hobby), and every year around Christmas I take the time for a small project with them. Last Christmas this was a Christmas tree (https://github.com/thebetar/ArduinoChristmas) with blinking lights that played a random Christmas song every hour. This year I built a Christmas show on an Arduino Uno: six LEDs that blink along with the music, three beepers that play Christmas songs in three voices, a small screen with Christmas wishes in English, Polish and Dutch and a button to start the next song.

But the show itself is not what made this year special. This time I built it together with Claude, and that made the whole thing super easy and a lot of fun.

## How I built it this year

[Image: The idea by me, the diagram drawn by the agent, the wiring done by me, the code written, compiled and uploaded by the agent, and the show tested by me]

I came up with the ideas and did the wiring, the agent did the rest

I started by giving a Claude agent the list of components I wanted to use: an Arduino Uno, six LEDs, three buzzers, a button, a small OLED screen and a breadboard with some resistors and wires. From that it worked out which part should go on which pin and drew the wiring diagram for me.

[Image: Wiring diagram: D2 to D7 to six LEDs through 220 ohm resistors, D8 to the button, D9 to D11 to three buzzers through 100 ohm resistors, A4 and A5 to the OLED screen, everything to a shared ground rail]

The wiring diagram that the agent drew for me

With the diagram next to me I connected everything on the breadboard, and the agent helped with tips along the way, like which leg of an LED goes to the pin. Then I gave it access to my Arduino. With arduino-cli (https://arduino.github.io/arduino-cli/) it can compile the code and upload it to the board by itself, so from then on it wrote all the code.

This made building the show feel more like having a conversation than programming. The creative part, imagining what I wanted the show to do, was still mine, and the agent turned it into code. The first version played "Jingle Bells" with some light effects and messages. Then I just came up with new ideas: three more songs, more messages and lights that follow the notes of the music. The agent wrote and uploaded the code, I listened and looked, and came up with the next idea. The results were quite good, and the next step is a 3D printed case for it, for which Claude also made the 3D model.

## Learning by asking questions

What I enjoyed most was that I could ask questions about everything. When I followed a tutorial in the past, I just picked the resistor that the tutorial recommended. It worked, so I never really knew why it had to be that one. This time I simply asked the agent how a resistor is chosen exactly, and got an explanation for my own circuit. The same went for all the other small things I would normally just copy. Every answer was about my own project, which makes it a lot easier to remember than an explanation in a tutorial.

## Conclusion

Building the show this way was a lot of fun and very easy. I could spend my time on the fun parts, coming up with ideas, putting it together and seeing and hearing the result, while the agent took care of the code and answered every question I had.

I think this means anyone can now build projects like this, even without any experience in programming or electronics. The parts are cheap, you can find all of them at a Dutch shop like TinyTronics (https://www.tinytronics.nl/en), and you learn a lot more than when you only follow instructions. So why not make it your own Christmas project this year? All the code and the wiring diagram are on GitHub (https://github.com/thebetar/ArduinoChristmas2026), so you can build the same show or give it to your own agent as a starting point.

Merry Christmas, Wesołych Świąt and Vrolijk kerstfeest! Want to read more blogs like this? Subscribe below and you will get a message when a new one comes out.
`,
};

export default blog;
