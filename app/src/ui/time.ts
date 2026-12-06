/** Evening and night (6 pm to 5 am): the app's wording and colors lean toward rest then. */
export const isEvening = (d = new Date()) => d.getHours() >= 18 || d.getHours() < 5;
