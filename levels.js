const LEVELS = [
  {
    name: "Element selector",
    task: "Select all the plates on the table.",
    html: `<plate></plate><plate></plate><bento></bento><plate></plate>`,
    answer: "plate",
    solution: "plate",
    hint: "Every element has a tag name. Check the HTML viewer to see what plates are called, then target that name on its own."
  },
  {
    name: "ID selector",
    task: "Select the fancy plate.",
    html: `<plate id="fancy"><apple></apple></plate><plate></plate><bento></bento><plate></plate>`,
    answer: "#fancy",
    solution: "#fancy",
    hint: "An id is targeted with a # followed by its value."
  },
  {
    name: "Class selector",
    task: "Select the small apples.",
    html: `<plate><apple class="small"></apple></plate><plate><apple class="small"></apple></plate><plate><apple></apple></plate><plate><orange></orange></plate>`,
    answer: ".small",
    solution: ".small",
    hint: "A class is targeted with a dot followed by its name."
  },
  {
    name: "Element + class",
    task: "Select the small oranges — and only the small ones.",
    html: `<plate><orange class="small"></orange></plate><plate><apple class="small"></apple></plate><plate><orange></orange></plate><plate><orange class="small"></orange></plate>`,
    answer: "orange.small",
    solution: "orange.small",
    hint: "Combine the element name and the class with no space between them, so the small apple does not match."
  },
  {
    name: "Descendant selector",
    task: "Select the apple on the fancy plate.",
    html: `<plate id="fancy"><apple></apple></plate><plate><apple></apple></plate><plate><orange></orange></plate><bento></bento>`,
    answer: "#fancy apple",
    solution: "#fancy apple",
    hint: "Put the ancestor first, then a space, then the element inside it."
  },
  {
    name: "Child combinator",
    task: "Select the pickle that sits directly on a plate — not the one inside the bento.",
    html: `<plate><pickle></pickle></plate><plate><bento><pickle></pickle></bento></plate><plate><apple></apple></plate>`,
    answer: "plate > pickle",
    solution: "plate > pickle",
    hint: "Use the > combinator to pick only direct children."
  },
  {
    name: "Universal selector",
    task: "Select every element on the table — plates, food, everything.",
    html: `<plate><apple></apple></plate><bento><pickle></pickle></bento><plate></plate>`,
    answer: "*",
    solution: "*",
    hint: "There is a single character that matches every element."
  },
  {
    name: "Adjacent sibling",
    task: "Select the pickles that come immediately after an apple.",
    tableClass: "platter",
    html: `<plate><apple></apple><pickle></pickle><pickle></pickle><apple></apple><pickle></pickle><orange></orange></plate>`,
    answer: "apple + pickle",
    solution: "apple + pickle",
    hint: "The + combinator picks the element that comes right after another, and skips pickles that follow pickles."
  },
  {
    name: "General sibling",
    task: "Select every pickle that comes after an apple — not just the first one.",
    tableClass: "platter",
    html: `<plate><apple></apple><pickle></pickle><apple></apple><pickle></pickle><pickle></pickle><orange></orange></plate>`,
    answer: "apple ~ pickle",
    solution: "apple ~ pickle",
    hint: "The ~ combinator picks every following sibling, not just the next one."
  },
  {
    name: ":first-child",
    task: "Select the first plate on the table.",
    html: `<plate></plate><plate></plate><plate></plate><bento></bento><plate></plate>`,
    answer: "plate:first-child",
    solution: "plate:first-child",
    hint: ":first-child matches an element that is the first child of its parent."
  },
  {
    name: ":last-child",
    task: "Select the bento that is the very last child on the table.",
    html: `<bento></bento><plate></plate><bento></bento>`,
    answer: "bento:last-child",
    solution: "bento:last-child",
    hint: ":last-child matches an element that is the last child of its parent."
  },
  {
    name: ":nth-child()",
    task: "Select the third plate from the left.",
    html: `<plate></plate><plate></plate><plate></plate><bento></bento><plate></plate>`,
    answer: "plate:nth-child(3)",
    solution: "plate:nth-child(3)",
    hint: ":nth-child() counts all children of the parent, not just the plates. Here the third child happens to be the third plate."
  },
  {
    name: ":nth-child(even)",
    task: "Select every even pickle on the platter — the 2nd, 4th and 6th pickles.",
    tableClass: "platter",
    html: `<plate><pickle></pickle><pickle></pickle><pickle></pickle><pickle></pickle><pickle></pickle><pickle></pickle></plate>`,
    answer: "pickle:nth-child(even)",
    solution: "pickle:nth-child(even)",
    hint: ":nth-child(even) — or :nth-child(2n) — picks every even-positioned child."
  },
  {
    name: ":first-of-type",
    task: "Select the very first apple on the plate.",
    tableClass: "platter",
    html: `<plate><pickle></pickle><apple></apple><orange></orange><apple></apple><pickle></pickle></plate>`,
    answer: "apple:first-of-type",
    solution: "apple:first-of-type",
    hint: "Unlike :first-child, :first-of-type counts only siblings of the same element type."
  },
  {
    name: ":last-of-type",
    task: "Select the last pickle on the plate.",
    tableClass: "platter",
    html: `<plate><pickle></pickle><apple></apple><pickle></pickle><orange></orange><apple></apple></plate>`,
    answer: "pickle:last-of-type",
    solution: "pickle:last-of-type",
    hint: ":last-of-type finds the last element of its type among its siblings."
  },
  {
    name: ":nth-of-type()",
    task: "Select the second orange on the plate.",
    tableClass: "platter",
    html: `<plate><orange></orange><apple></apple><orange></orange><orange></orange><pickle></pickle></plate>`,
    answer: "orange:nth-of-type(2)",
    solution: "orange:nth-of-type(2)",
    hint: ":nth-of-type() counts only siblings of that element type — the apples and pickles do not count."
  },
  {
    name: ":only-child",
    task: "Select the apple that is the only child of its plate.",
    html: `<plate><apple></apple></plate><plate><apple></apple><pickle></pickle></plate><plate><apple></apple><apple></apple></plate>`,
    answer: "apple:only-child",
    solution: "apple:only-child",
    hint: ":only-child matches an element that has no siblings at all."
  },
  {
    name: ":empty",
    task: "Select the empty plates.",
    html: `<plate></plate><plate><apple></apple></plate><plate></plate><plate><pickle></pickle></plate><bento></bento>`,
    answer: "plate:empty",
    solution: "plate:empty",
    hint: ":empty matches elements with no children and no text. The empty bento is not a plate!"
  },
  {
    name: ":not()",
    task: "Select the plates that are NOT small.",
    html: `<plate class="small"></plate><plate></plate><plate class="small"></plate><plate></plate><bento></bento>`,
    answer: "plate:not(.small)",
    solution: "plate:not(.small)",
    hint: "Put the selector you want to exclude inside :not(...)."
  },
  {
    name: "Attribute presence",
    task: "Select the spicy pickles — the ones with a spicy attribute.",
    html: `<plate><pickle spicy></pickle><pickle></pickle></plate><plate><pickle spicy></pickle><pickle></pickle></plate><apple spicy></apple>`,
    answer: "pickle[spicy]",
    solution: "pickle[spicy]",
    hint: "Attribute selectors live in square brackets. Careful: the spicy apple should not be selected."
  },
  {
    name: "Attribute value",
    task: 'Select the large plates — the ones with size="large".',
    html: `<plate size="large"></plate><plate size="small"></plate><plate size="large"></plate><plate></plate><bento size="large"></bento>`,
    answer: 'plate[size="large"]',
    solution: 'plate[size="large"]',
    hint: "Match an attribute value exactly with [size=\"large\"] — and keep the element name so the large bento stays out."
  },
  {
    name: "Attribute prefix",
    task: 'Select the pickles whose name starts with "sour".',
    html: `<plate><pickle name="sour-dill"></pickle><pickle name="sweet-gherkin"></pickle></plate><plate><pickle name="sour-garlic"></pickle><pickle name="spicy-sour"></pickle></plate>`,
    answer: 'pickle[name^="sour"]',
    solution: 'pickle[name^="sour"]',
    hint: 'The ^= operator matches the start of an attribute value. "spicy-sour" only ends with sour.'
  },
  {
    name: "Attribute contains",
    task: 'Select the pickles whose name contains "dill".',
    html: `<plate><pickle name="sour-dill"></pickle><pickle name="dill-crunch"></pickle></plate><plate><pickle name="sweet-gherkin"></pickle><pickle name="garlic-dill"></pickle></plate>`,
    answer: 'pickle[name*="dill"]',
    solution: 'pickle[name*="dill"]',
    hint: "The *= operator matches any attribute value that contains the text, wherever it appears."
  },
  {
    name: "Combo challenge",
    task: "Select the small pickles that sit on the fancy plate — and nothing else.",
    html: `<plate id="fancy"><pickle class="small"></pickle><pickle></pickle><apple class="small"></apple></plate><plate><pickle class="small"></pickle></plate><plate class="small"><pickle class="small"></pickle></plate>`,
    answer: "#fancy pickle.small",
    solution: "#fancy pickle.small",
    hint: "Combine a descendant selector with an element + class selector. Remember: #fancy .small would also catch the apple."
  },
  {
    name: ":nth-child(3n)",
    task: "Select every third pickle on the platter — the 3rd and the 6th.",
    tableClass: "platter",
    html: `<plate><pickle></pickle><pickle></pickle><pickle></pickle><pickle></pickle><pickle></pickle><pickle></pickle></plate>`,
    answer: "pickle:nth-child(3n)",
    solution: "pickle:nth-child(3n)",
    hint: ":nth-child() also accepts formulas like 3n, which means every 3rd child."
  },
  {
    name: "Final boss",
    task: "Final boss: select every spicy pickle that is NOT on the fancy plate.",
    html: `<plate id="fancy"><pickle spicy></pickle></plate><plate><pickle spicy></pickle><pickle></pickle></plate><bento><pickle spicy></pickle></bento><plate><pickle></pickle><pickle spicy></pickle></plate>`,
    answer: "pickle[spicy]:not(#fancy pickle)",
    solution: "pickle[spicy]:not(#fancy pickle)",
    hint: "Combine the attribute selector with :not(), and put the fancy plate's descendant selector inside the :not()."
  }
];
