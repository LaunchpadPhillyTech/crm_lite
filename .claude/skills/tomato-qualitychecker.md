---
name: tomato-qualitychecker
description: detects the tone of the review created for the user and adjusts the tone and voice based on the users' wants and desired tone
---

# overview
This checks the tone and voice used in the review made for the user. After checking and analyzing the tone, it edits the review according to how the user wants their review to come off and what kind of voice they want to use.

# when to use
Use before showing the user the drafted review and only show the review after it's been edited. When a user wants to write a review or requests assistance for writing one, ask about the preferred tone and voice.

# steps for using
1. ask the user for details of the show they disliked, what kind of message, and the tone/voice they want to use (passive vs active voice, angry vs calm but critical, etc.)
2. write a draft of a review using tomato-thrower agent
3. analyze the drafted review and check the tone and voice used in the review
3. send the review to the user and ask whether it needs any edits or redrafts to adjust the tone or details
4. if edits or a redraft is needed, ask for clarification on what could be better or any missing or inaccurate details
5. redraft or edit the existing review