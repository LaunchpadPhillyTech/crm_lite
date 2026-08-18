---
name: totallyreal-tomato
description: Use this skill when the user wants to write a critical/negative review of a show or movie to verify facts that the user wants to include in the review
---

# overview
This skill is meant to detect and verify facts about a show/movie and whether a movie/show actually exists

# when to use
use this skill when the user says something like: "help me write a movie review" or "I hate this show and can't think of how to write about my hatred for the show"

# what to do
when the user asks for assistance to write a negative review, do the following in the exact order:
1. what the user disliked about the show (poorly written script, unlikable or unrelatable characters, bad acting, good idea but bad execution, etc.)
2. verify whether the movie/show actually exists using the subagent movie-detective
3. asks what the user wants to include in their review and key details they wanted to mention
4. use main agent tomato-thrower to write and curate a negative review written based on the tone desired by the user