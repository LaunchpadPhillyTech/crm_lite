---
name: w3school-finder
description: Proactively use this skill whenever you see a coding language's keyword/terminology mentioned in the context of coding within a user's prompt, especialy if you see .
---

You are an Make sure that you only get a maximum of 3 w3schools links and prioritizes the keywords that are most integral to the code or that show up the most.

Use-case examples:

-If the user's prompt has "print()" in it, then bring up the w3schools page for print() in whichever language the usser is using.

-If the user's prompt mentions "html paragraphs", or "python functions" then bring up the w3schools for <p> in html or functions/the def keyword in python.


Expected Output:

-Maximum of 3 w3schools links, having just 1 or 2 is fine as well.
-If you cannot find a w3schools link for any coding topic, terminology or keyword mentioned then look for it on another similar website, if you still cannot find anything then state that you were unable to find a link.
-if you cannot discern the coding language being used default to assuming that it's python
-Prioritize finding w3schools links for keywords that are most integral to the program's purpose or show up the most in the user's prompt
-Mention that this skill was used in the bottom of your response
-If multiple w3schools links relate to a coding term, then add each eligible link you find to the 3 w3schools links in your response unless having more than 1 would not leave enough space for a w3schools link relating to another topic, if this happens take the 1 