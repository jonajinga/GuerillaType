# Recipes: the source (release 263)

plans/modes.md, item 5: "Each source is confirmed public domain, its edition and date recorded in notes/, before it is imported."

- **Work.** *The Boston Cooking-School Cook Book*, by Fannie Merritt Farmer. First printed in 1896.
- **Edition imported.** The revised edition, "with one hundred and twenty-five new recipes", Little, Brown, and Company, Boston, 1910 (its copyright lines read 1896 to 1906). This is the edition Project Gutenberg holds as ebook 65061 (released April 11, 2021, updated October 18, 2024), produced by the Online Distributed Proofreading Team from scans at the Internet Archive.
- **Rights.** Printed in 1910, so in the public domain in the United States. The site credits the book, its author, the first printing, the edition and Project Gutenberg on the list's i box and on each recipe's results card.
- **Text.** Kept whole, as downloaded from the Gutenberg mirror, at src/content/recipes/boston-cooking-school-cook-book.txt; scripts/import-recipes.mjs reads it.

## What the import does

- Takes a recipe only where the book gives a title, a list of ingredients and a method. The meats and many vegetables are prose with no list, so few of them are in; the time tables, the menus and the household hints have none and are left out.
- Keeps the book's words. It joins wrapped lines, drops Gutenberg's marks for italics and bold, and writes each printed fraction with a slash (½ as 1/2, 1½ as 1 1/2), as the site writes a fraction wherever a text is typed: one key types one character (src/assets/js/engine/plain-keys.js), so the single sign ½ cannot be typed as three keys. A line in italics that names where a recipe came from (*German Confectioner*) is kept as a line of its own.
- Leaves out a recipe with any other character no key types once that is done, above all the degree sign (65° F.), and counts them in its report.

## For the owner

The brief named the 1896 book. Project Gutenberg has only the revised edition of 1910, so the recipes are that edition's, and the credit says so.
