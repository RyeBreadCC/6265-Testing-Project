# 6265 Software Testing: React Duolingo Clone

This is the central repository for our software testing team project. We are testing a Next.js/React clone of Duolingo using Jest and Cypress.

## Local Setup Instructions
Everyone must run these intial commands to configure their local environment:

1. Clone this repository to your local machine:
   `git clone https://github.com/RyeBreadCC/6265-Testing-Project.git`
2. Change into the project directory:
   `cd 6265-Testing-Project` (or `cd react-duolingo` depending on how it cloned)
3. Download standard React dependencies:
   `npm install`
4. Install the testing frameworks:
   `npm install --save-dev jest cypress @testing-library/react`
5. Verify the app works locally:
   `npm run dev` (This will host the site on `localhost:3000`)

**Note for Windows Users:** 
If `npm install` throws a red Execution Policy error, open PowerShell as Administrator and run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`, then restart your IDE/terminal.




## Original README from Bryan Jennings Below:

https://react-duolingo-clone.vercel.app/ 

A simple [Duolingo](https://www.duolingo.com) web app clone written with [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Next.js](https://nextjs.org/), [Tailwind](https://tailwindcss.com/), and [Zustand](https://github.com/pmndrs/zustand). I used [create-t3-app](https://github.com/t3-oss/create-t3-app) to initialize the project.

<img src="./screenshots/screenshot-mobile.png" alt="Mobile screenshot" />
<img src="./screenshots/screenshot-desktop.png" alt="Desktop screenshot" />
