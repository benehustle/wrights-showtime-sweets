// A row renders only when confirmed is true.
// Past rows (end date before today in Australia/Brisbane) move to Recently.

export const SHOWS = [
  {
    name: "Jimboomba Festival Christmas Event",
    town: "Jimboomba QLD",
    place: "Hills College Grounds",
    start: "2026-12-11",
    end: "2026-12-13",
    hours: ["Fri 4pm to 9pm", "Sat 12pm to 9pm", "Sun 12pm to 8pm"],
    confirmed: false,
  },
  {
    name: "Royal Canberra Show",
    town: "Canberra ACT",
    start: "2027-02-19",
    end: "2027-02-21",
    confirmed: false,
  },
  {
    name: "Mackay Show",
    town: "Mackay QLD",
    start: "2027-06-15",
    end: "2027-06-17",
    confirmed: false,
  },
  {
    name: "Ingham Show",
    town: "Ingham QLD",
    start: "2027-06-24",
    end: "2027-06-25",
    confirmed: false,
  },
  {
    name: "Cairns Show",
    town: "Cairns QLD",
    start: "2026-07-15",
    end: "2026-07-17",
    confirmed: false,
  },
];
