/* The quiz pages that once had an address of their own, /modes/<slug>/
   (src/modes-quiz.njk), each now a small page that sends the browser to
   the typing test. Word ladder (release 263) was born in the typing
   test and has none. A default export only (see src/_data/quotes.js). */
import quizPages from "./quizPages.js";

export default quizPages.filter((q) => q.forward !== false);
