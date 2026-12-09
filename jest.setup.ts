import "@testing-library/jest-dom";
import { beforeEach } from "@jest/globals";
import { useBoundStore } from "./src/hooks/useBoundStore";
import languages from "./src/utils/languages";

beforeEach(() => {
  useBoundStore.setState({
    // log out user
    name: "",
    username: "",
    loggedIn: false,

    // reset language to default = Spanish
    language: languages[6],

    // reset streak
    streak: 0,
    activeDays: new Set(),

    goalXp: 10, // default XP goal
    xpByDate: {}, // reset XP
    lingots: 0,
    lessonsCompleted: 0,

  });
});