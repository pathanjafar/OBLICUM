# Orbit School learner journey

[Try the released site](https://pathanjafar.github.io/OBLICUM/) · [Interface details](ui-and-motion.md)

A new learner should be able to answer three questions on arrival. What will I learn? Can I try it here? Where do I start? A returning learner should see the work they left and the next useful action.

## The main journey

1. **Discover** — Home explains the value of running examples in the browser. Predict what JavaScript prints, then remove the quotes to see why the result changes from 11 to 2. The example is optional.
2. **Start** — [Start the first lesson](https://pathanjafar.github.io/OBLICUM/?course=roadmap-foundations&lesson=1) opens “How the web works” directly. No account, setup, placement test or course selection is required.
3. **Learn** — Read one goal and a worked example. Predict the outcome. Follow the change and compare it with the prediction. Some topics use a trace or an investigation instead. Step links allow jumping ahead.
4. **Practice** — Try the task in the workspace. Run the example or interact with the simulation. Use available hints and compare the result. On phones the practice workspace comes before the next action.
5. **Check** — Answer one new question. A correct answer completes the lesson. A miss provides feedback and a way back to the example. Retry now or leave the question for Review. Skipping keeps an unfinished lesson open.
6. **Continue** — Open the next lesson. A course can suggest moving on after its core lessons. Finishing the last lesson with gaps points to the first gap. Completing all lessons makes the course certificate available.
7. **Return** — Home and [Progress](https://pathanjafar.github.io/OBLICUM/?view=dashboard) resume the latest lesson step or quick exercise. After a successful final answer, Home offers the next lesson, the plan or the next course as appropriate.
8. **Retain and apply** — [Review](https://pathanjafar.github.io/OBLICUM/?view=review) brings questions back at increasing intervals. [Build a project](https://pathanjafar.github.io/OBLICUM/?view=plan#project) takes learners to seven Lead Tracker milestones. Save evidence and export work from [Portfolio](https://pathanjafar.github.io/OBLICUM/?view=portfolio).

## Other ways in

| Learner intent | Entry and next action | What counts |
| --- | --- | --- |
| I know the subject | Choose a subject on Home or open [Courses](https://pathanjafar.github.io/OBLICUM/?view=all). Search for a topic, open a lesson or jump to practice. | One completion per lesson across all routes. |
| I only have a few minutes | Open a quick exercise in any course. Fill a code gap, identify what caused a result or apply an idea from a worked example. | Solved exercises have separate totals. They do not earn course certificates. |
| I want more theory | Open **Go deeper** on a short course’s overview or follow an example from Theory. Pick a beginner, intermediate or advanced lesson. | Passing its question earns independent exercise progress. |
| I need a sequence | Open [Learning path](https://pathanjafar.github.io/OBLICUM/?path=web) for seven stages. Choose a shorter plan for a specific goal, or browse full-stack topics by level from Courses. | Required and optional routes are visible. Learners can skip ahead. |
| I got stuck | Revisit the example or open Review. Try the missed question again. | A correct retry also completes the lesson. Later misses do not erase completed lessons. |
| I want to keep my work | Use More for saved courses and [Sync & offline](https://pathanjafar.github.io/OBLICUM/?view=sync). Back up progress before changing devices and download runtimes before going offline. | Progress is stored in the browser. A saved course is a bookmark. |
| Someone sent me a link | Open the course, topic, lesson step or project directly. Lesson tools lead to the course outline, topic guide, plan and step sharing. | Opening a shared lesson does not mark it complete. |

## What the audit changed

| Friction in the previous flow | Decision |
| --- | --- |
| Multiple starting points with similar names | Give Home one primary action. Keep subjects and the seven-stage path as alternatives. |
| A returning learner saw the introductory example again | Replace it with the saved task, an instruction and the next action. |
| Navigation mixed destinations with several ways of browsing courses | Keep Courses, Learning path, Review and Progress visible. Put less frequent actions under More. Retain existing addresses. |
| Intros, predictions and tools repeated across steps | Put the goal at the start, group utilities and keep earlier work available on demand. |
| A quiz, a separate checkpoint and a finish button could disagree | Use a single final question and the same completion record for the plan and progress screens. |
| Exercise success was hard to find later | Show progress in the courses started, with the remaining courses available under Browse. |

## How to evaluate the release

Use a new browser profile and a returning one. Follow the main journey, then check direct links, skip and retry, an exercise, course completion, the project, offline study and backup. Test a narrow phone viewport, keyboard navigation and the dark theme.

The audit is based on the product and browser checks. For a learner study, ask first-time users to explain what the site teaches, start without guidance, find a specific topic and return to unfinished work. Observe where they hesitate before giving instructions. Automated checks cannot measure learner understanding.
