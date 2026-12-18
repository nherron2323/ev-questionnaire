/* "How you work": the same for every trade, not timed, and never part of the skills level.
   traits: [name, interview question for the office]. situations: two per trait; b / m = fingerprints (EA_FP) of the
   2-point and 1-point answers. prefs: no right answer. written: short answers. See README, 'Applicant tests'.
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
{"id": "s10", "t": "safe", "q": "You're in the middle of a job when two emergency calls come in, and your phone keeps ringing. What would you most likely do?", "o": ["Leave right away for the closest call", "Ask a coworker to sort out the calls while I keep going", "Make my work safe, then ask the office which call comes first", "Finish the job first, then return the calls"], "b": ["2cd15639"], "m": ["f3847ade", "3184549c"]}
],
prefs: [
{"id": "p1", "n": "Kind of work", "q": "Which kind of work suits you better?", "o": ["Several short service calls in a day", "One bigger project over days or weeks", "Either one"]},
{"id": "p2", "n": "Working with others", "q": "How do you like to work?", "o": ["Mostly on my own", "Alongside a partner or crew", "Either one"]},
{"id": "p3", "n": "Changes of plan", "q": "Which sounds more like you?", "o": ["I like to know the day's plan and stick to it", "I like days that change as they go", "Either one"]},
{"id": "p4", "n": "Hearing about a mistake", "q": "How would you rather hear that something you did was wrong?", "o": ["On the spot, right when it happens", "Later, in private", "Either one"]}
],
written: [
{"id": "w1", "q": "Tell us about a time you and a coworker disagreed. What did you do?"},
{"id": "w2", "q": "What does a good day at work look like for you?"}
]
};
