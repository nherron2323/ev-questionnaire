/* "How you work": not timed, and never part of the skills level.
   traits: [name, interview question for the office]. situations: two per trait; b / m = fingerprints (EA_FP) of the
   2-point and 1-point answers. prefs: no right answer. written: short answers. See README, 'Applicant tests'.
   j = only for this job, taking the place of question r. Everything else is the same for everyone.
   Keep questions about work behavior only. Nothing about health, mood, stress, sleep, family, age, religion or background. */
window.EA_STYLE = {
traits: {"team": ["Teamwork", "Tell me about a coworker who was hard to work with. What did you do about it?"], "own": ["Honesty and ownership", "Tell me about a mistake you made on a job. Who did you tell, and when?"], "feed": ["Taking feedback", "What is the most useful criticism a boss ever gave you? What did you change?"], "cust": ["Customer care", "Tell me about an unhappy customer. How did the visit end?"], "safe": ["Safety under pressure", "Tell me about a time you were pushed to cut a corner. What did you say?"]},
situations: [
{"id": "s1", "t": "team", "q": "You finish your part of a job an hour early. Your coworker is running behind. What would you most likely do?", "o": ["Ask what they need and pitch in", "Call the office and ask what is next", "Take a break until they catch up", "Start cleaning up and loading the van"], "b": ["f77de3d9"], "m": ["e2ef1142", "a8028275"]},
{"id": "s2", "t": "team", "q": "A coworker keeps leaving tools and trash behind for you to clean up. What would you most likely do?", "o": ["Clean it up and let it go", "Leave my own mess so they see how it feels", "Bring it up with the crew lead first", "Talk to them about it, calmly and in person"], "b": ["f50e0bed"], "m": ["5fecaa75", "2fec7eff"]},
{"id": "s3", "t": "own", "q": "You're home for the night and realize you may have left a connection loose at a customer's house. What would you most likely do?", "o": ["Go back first thing in the morning, then tell the lead", "Wait and see if the customer calls", "Mention it if someone asks about that job", "Call the lead tonight so it can be made safe"], "b": ["b5c4569e"], "m": ["8a8afda4"]},
{"id": "s4", "t": "own", "q": "You scratch a customer's door frame while carrying a ladder. Nobody saw it. What would you most likely do?", "o": ["Point out that the frame was already worn", "Tell the lead right away and agree how to tell the customer", "Touch it up myself and mention it later", "Say nothing unless the customer notices"], "b": ["707f8ee7"], "m": ["ba88a602"]},
{"id": "s5", "t": "feed", "q": "Your lead says a piece of your work has to be redone, and a coworker hears it. What would you most likely do?", "o": ["Fix it, then talk with the lead in private about how it was said", "Ask what needs to change, then fix it", "Explain why I did it that way before I agree to redo it", "Redo it, but make it clear I disagree"], "b": ["2cfdf794", "afb74a3a"], "m": ["133fb784"]},
{"id": "s6", "t": "feed", "q": "A less experienced coworker shows you a faster way to do something, and it meets code. What would you most likely do?", "o": ["Remind them who has more experience", "Ask the lead which way to use", "Try it and thank them", "Use my way today and look into theirs later"], "b": ["34e8e77c"], "m": ["b6ed8663", "df55ce59"]},
{"id": "s7", "t": "cust", "q": "A customer is angry about a delay you didn't cause. What would you most likely do?", "o": ["Explain whose fault the delay was", "Listen, say sorry for the trouble and tell them what happens next", "Ask the office to call them", "Keep working and stay quiet until they calm down"], "b": ["b68bcdee"], "m": ["8da527f2", "dd64935d"]},
{"id": "s8", "t": "cust", "q": "A customer asks you to add an outlet that isn't on the work order. What would you most likely do?", "o": ["Say it isn't on the order and stick to the job", "Add it for free to keep them happy", "Check with the office on price and time, then get back to them", "Offer to come back and do it for cash"], "b": ["5221f391"], "m": ["89692292"]},
{"id": "s9", "t": "safe", "q": "You're running late, and your lead tells you to skip a safety step. What would you most likely do?", "o": ["Say I won't skip it, and suggest another way to save time", "Skip it if I've done the job many times", "Skip it this once, since the lead said so", "Do the step anyway and not mention it"], "b": ["49bac33f"], "m": ["279cf60a"]},
{"id": "s10", "t": "safe", "q": "You're in the middle of a job when two emergency calls come in, and your phone keeps ringing. What would you most likely do?", "o": ["Leave right away for the closest call", "Ask a coworker to sort out the calls while I keep going", "Make my work safe, then ask the office which call comes first", "Finish the job first, then return the calls"], "b": ["2cd15639"], "m": ["f3847ade", "3184549c"]},
{"id": "s3c", "t": "own", "j": "coordinator", "r": "s3", "q": "You're home for the night and realize you never ordered a part that tomorrow's crew needs. What would you most likely do?", "o": ["Mention it if someone asks about that job", "Go in early, try to find one, then tell the lead", "Wait and see if the crew has one in the van", "Tell the lead tonight and start looking for the part"], "b": ["63fb5c5f"], "m": ["9e1c5949"]},
{"id": "s4c", "t": "own", "j": "coordinator", "r": "s4", "q": "You sent the wrong material to a job, and nobody has noticed yet. What would you most likely do?", "o": ["Point out that the list was hard to read", "Tell the crew right away and get the right material moving", "Wait and see if they can make it work", "Swap it myself and mention it later"], "b": ["890c57e8"], "m": ["9327ec18"]},
{"id": "s9c", "t": "safe", "j": "coordinator", "r": "s9", "q": "You're running late loading a van, and the lead tells you not to bother strapping down a heavy load. What would you most likely do?", "o": ["Strap it down anyway and not mention it", "Say I won't skip it, and suggest another way to save time", "Skip it if the drive is short", "Skip it this once, since the lead said so"], "b": ["182e682e"], "m": ["a65aab76"]},
{"id": "s10c", "t": "safe", "j": "coordinator", "r": "s10", "q": "A crew is waiting on a generator. You are alone, and it feels too heavy to load by yourself. What would you most likely do?", "o": ["Go slowly and load it alone", "Stop and get help or the right equipment", "Load it fast so nobody has to wait", "Call the crew about the delay, then decide"], "b": ["043d7025"], "m": ["4acb0cc7"]}
],
prefs: [
{"id": "p1", "n": "Kind of work", "q": "Which kind of work suits you better?", "o": ["Several short service calls in a day", "One bigger project over days or weeks", "Either one"]},
{"id": "p2", "n": "Working with others", "q": "How do you like to work?", "o": ["Mostly on my own", "Alongside a partner or crew", "Either one"]},
{"id": "p3", "n": "Changes of plan", "q": "Which sounds more like you?", "o": ["I like to know the day's plan and stick to it", "I like days that change as they go", "Either one"]},
{"id": "p4", "n": "Hearing about a mistake", "q": "How would you rather hear that something you did was wrong?", "o": ["On the spot, right when it happens", "Later, in private", "Either one"]},
{"id": "p1c", "j": "coordinator", "r": "p1", "n": "Kind of work", "q": "Which kind of work suits you better?", "o": ["Lots of small tasks that come and go", "A few big projects over weeks", "Either one"]}
],
/* Enneagram: a self-description, scored 2 / 1 / 0 per statement, two statements per type. For the interview only,
   never for screening: the Enneagram isn't validated for predicting job performance. Statements are our own wording. */
enneaScale: ["A lot like me", "A little like me", "Not like me"],
enneaTypes: {"1": ["Reformer", "high standards, wants things done right"], "2": ["Helper", "looks after people, pitches in"], "3": ["Achiever", "goal-driven, wants results"], "4": ["Individualist", "wants meaningful work and their own touch"], "5": ["Investigator", "wants to understand first, works things out alone"], "6": ["Loyalist", "plans for problems, loyal to a team they trust"], "7": ["Enthusiast", "wants variety and new ideas"], "8": ["Challenger", "direct, takes charge"], "9": ["Peacemaker", "steady, smooths over conflict"]},
ennea: [
{"id": "n1a", "e": 1, "q": "I notice small mistakes in work that other people miss."},
{"id": "n1b", "e": 1, "q": "I'd rather redo a job than leave it less than right."},
{"id": "n2a", "e": 2, "q": "I'm usually the first to pitch in when someone needs a hand."},
{"id": "n2b", "e": 2, "q": "It matters to me that the people I work with feel looked after."},
{"id": "n3a", "e": 3, "q": "I set goals for myself and push hard to hit them."},
{"id": "n3b", "e": 3, "q": "I like being known as someone who gets results."},
{"id": "n4a", "e": 4, "q": "I like to put my own stamp on how a job gets done."},
{"id": "n4b", "e": 4, "q": "I'd rather do work that feels meaningful than work that's just routine."},
{"id": "n5a", "e": 5, "q": "I want to understand how something works before I touch it."},
{"id": "n5b", "e": 5, "q": "I like to read up and figure things out on my own."},
{"id": "n6a", "e": 6, "q": "I think about what could go wrong and plan for it."},
{"id": "n6b", "e": 6, "q": "I stay loyal to a crew and a company I trust."},
{"id": "n7a", "e": 7, "q": "I get restless doing the same thing every day and like variety."},
{"id": "n7b", "e": 7, "q": "I'm often the one with a new idea or a different way to try."},
{"id": "n8a", "e": 8, "q": "When a job is going sideways, I speak up and take charge."},
{"id": "n8b", "e": 8, "q": "I'd rather be direct with people than tiptoe around a problem."},
{"id": "n9a", "e": 9, "q": "I'm good at calming things down when people disagree."},
{"id": "n9b", "e": 9, "q": "I go with the flow and keep a steady pace."}
],
written: [
{"id": "w1", "q": "Tell us about a time you and a coworker disagreed. What did you do?"},
{"id": "w2", "q": "What does a good day at work look like for you?"}
]
};
