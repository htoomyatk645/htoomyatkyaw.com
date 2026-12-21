---
title: Rekursio
tagline: My own venture in healthcare operations, in inception, and the hardware project I'm using to learn circuits, ESP32s and how agents reach the physical world. More info coming soon.
year: 2026
tags: Venture, Hardware, Healthcare, Brand
role: Founder. Hardware prototyping, brand identity and design
timeline: 2026, in progress
team: Early stage
industry: Healthcare operations
announce: A winter break project. I'm using Rekursio to learn hardware and electronics from scratch: circuits, microcontrollers, sensors and computer vision.
---
:::decision In progress
I'm building Rekursio and keeping both solutions under wraps for now.
:::

## The industry

Rekursio works in healthcare operations: the equipment, rooms and logistics that sit behind patient care in a hospital.

## The problem

Hospitals run on mobile equipment like infusion pumps, monitors, ventilators and wheelchairs, and that equipment moves all day. When nobody can say where something is, or whether it's clean and ready, nurses go looking for it. Hospitals end up renting or buying more of what they already own. The cost lands on the people with the least time to spare.

## What the research keeps showing

- **21 minutes per shift.** A GE Healthcare study found nurses spend an average of 21 minutes each shift searching for equipment. ([HIMSS](https://www.himss.org/resources/applying-rtls-technology-improve-nurse-efficiency-and-patient-care/))
- **About 12% of a shift.** In a 2015 international survey of 209 nurses and 30 doctors, respondents said about 12% of their shift goes to looking for equipment. ([HIMSS](https://www.himss.org/resources/applying-rtls-technology-improve-nurse-efficiency-and-patient-care/))
- **In use about 40% of the time.** Pumps, ventilators, telemetry units and monitors make up about 95% of a hospital's clinical asset inventory, yet they're in use little more than 40% of the time. ([Fierce Healthcare](https://www.fiercehealthcare.com/finance/hospitals-waste-millions-portable-equipment))
- **Second-biggest time waster.** A 2010 Healthcare Management Council survey of nurses ranked finding supplies and equipment as the second-biggest waste of their time. ([HIMSS](https://www.himss.org/resources/applying-rtls-technology-improve-nurse-efficiency-and-patient-care/))

## The solution

I'm working on two ways to help nurses find equipment that's ready to use. I'll share the details here soon.

:::solutions
Solution 01
Solution 02
:::

## Why it's a hardware project

Software alone can't tell you where a piece of equipment is. Something physical has to sit in the room, notice what's there and report back. So Rekursio is hardware first, and it's the project I'm using to learn hardware from the ground up. I come from design and software, so almost all of this is new to me, and that's the point.

## What I'm learning

- **Circuits on a breadboard.** Power rails, resistors, LEDs and buttons, wired by hand from a starter kit before anything gets soldered.
- **Microcontrollers.** Arduino-style boards and ESP32s: reading and writing pins, then getting a board onto Wi-Fi and Bluetooth.
- **Screens and computer vision.** A 1080p webcam for trying vision models on my laptop, and an ESP32-S3 with a 1.69 inch display, a camera, a mic and a speaker, so a small device can see, listen and show what it's doing.
- **Sensing and signalling.** Bluetooth beacons, an infrared proximity sensor over I2C, and small vibration motors.
- **Power.** 3.7 V LiPo cells, so a board can run without a cable.

:::anim /media/rekursio/hardware.html 16:10 interactive
The parts on my desk, as cartoon 3D models. Drag to spin one, or pick another from the tabs.
:::

## The bridge I'm here to learn

Mainly, I'm using Rekursio to learn the bridge between agents, hardware and software. An AI agent can reason, but it can't touch anything. Hardware can sense and act, but it can't decide. What I care about is the seam between them: how an agent's decision becomes a signal on a pin, and how what a sensor or camera picks up comes back as data the agent and the app can use. Every part above is a small experiment on that seam.

## The identity so far

What I can share is the brand. I designed the Rekursio identity and style guide myself: a geometric snow leopard for perception and quiet awareness, chosen because the brand should feel calm in a clinical setting, an Exo 2 wordmark, IBM Plex for reading and technical detail, and a near-black and radar-green palette.

:::anim /media/rekursio/intro.html 16:9
The logo intro, coded from my Figma keyframes: the snow leopard and the wordmark trace on as lines, fill in, then the eyes open and blink once.
:::

:::canvas Rekursio brand system
frame: Primary mark | /media/rekursio/mark.jpg | 16:9
text: The horizontal logo pairs the geometric snow leopard with an Exo 2 wordmark.
frame: Visual mark | /media/rekursio/emblem.jpg | 16:9
text: The standalone emblem, for small sizes and app icons.
note: green | Flat colour only. No glow or gradient on the emblem.
frame: Core palette | /media/rekursio/colors.jpg | 16:9
text: Phantom Black, Radar Green, Ghost White and Shadow Green. Phantom carries the surface and Radar is saved for deliberate emphasis.
frame: Type | /media/rekursio/type.jpg | 16:9
text: Exo 2 SemiBold for the identity and headlines, with IBM Plex Sans and Mono supporting it.
:::

More soon.
