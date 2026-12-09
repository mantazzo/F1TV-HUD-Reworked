# F1TV HUD Reworked - Current Progress

## Available Overlays

- Speedometer
    - Fully remade, animated and responsive
    - Includes an automatic MPH units toggle
        - Can override it in Extended Controller to use the units you want instead
    - Includes F1TV style and Multiviewer style
    - Added Overtake Mode (OT) display for F1 2026 cars (replaces DRS for these cars): blinking Blue Outline when Active, Filled with Blue Tint when OT is Active and using Boost (Boost display only works for Player car, AI cars and for any car with Public Telemetry active in Multiplayer)
    - Can choose between "Linear" Brake display (showing actual Brake level used) or have it "On/Off" (similar to real life, actual brake level is hidden that way for privacy/competitive reasons) in the Extended Controller
    - Was the first "finished" overlay when I started this project! Still received improvements over time.
- Lap Timer
    - Remade with some personal adjustments
    - Shows your current time (if no reference time) or delta (if there is a reference time)
    - Dynamic comparison for Qualifying 1 and Qualifying 2 sessions (if in knockout positions), or you can override the check in the Extended Controller to Always compare to Leader's time
    - Compare against your Personal Best in Race and in Time Trial (if set), or use the Extended Controller to compare to other times
        - Select between Session Best, Personal Best or Rival times for Time Trial
        - Select between Fastest Lap, Personal Best or Last Lap times for Race
    - Sector bar works and shows yellow, green and purple sectors
    - Original plugin settings have been ported as well (showing Full Name in Comparison and hiding Tyre Compound)
    - If the current lap is invalid, the current lap time is shown in Red and Penalty Icon is displayed as well (can be toggled off in Extended Controller)
- Pit Timer
    - Remade in full, uses Primary Color from the game, color can be overwritten in Teams JSON
    - Only shows up when in race and only when in pitlane
    - Holds the pit stop values for 6 seconds when exiting pits, then hides
    - Can toggle between using Team Color for the Pit Stop Timer in Extended Controller
    - Currently does not show if a penalty is being served (hope to change that in a future update)
- Live Speed
    - Remade in full, uses Primary Color from the game or the overwrite from JSON
    - Dynamic units change depending on whether you use KPH or MPH as primary units in the game
    - A little bit of animation, animating the "LIVE SPEED" header and the "sponsor" logo
    - Can toggle between using Team Color for the Name in the Extended Controller
    - Color changes accordingly as well for speed values - RED for speed over 200 KPH and LIME when DRS is active
    - Overtake Mode (from F1 2026 cars) is also supported - speed values turn Blue when the car has Overtake Mode available 
- Fastest Lap
    - Fully remade
    - Small popup showing the fastest lap set, with laptime and driver name in team color
    - Works based on the received Event packet instead of cycling through data
    - Currently works in any session (might change it later)
    - Re-trigger system added as well (hides and shows again with new value if triggered while overlay was already displayed)
    - NOTE 2026-12: Currently partially bugged after F1 25 v1.27 update, the Event packet is not sent reliably (lacking in Multiplayer sessions, might be lacking in Offline Mode, also seems unstable in Single Player) 
- Weather
    - Fully remade
    - An overlay showing current weather and weather forecast for the next 5, 10, 15 and 30 minutes (or other periods)
        - Forecast Display can rotate the data for suitable sessions (usually Practice and Race sessions, can be toggled on/off in the Extended Controller)
        - Forecast Display can display data for other sessions in the Weekend Structure (can be controlled through Extended Controller)
    - Forecast can be toggled using the Extended Controller
    - Primary units change depending on the default temperature units set by the player
        - Units can be overwritten in Extended Controller or use Automatic from the game
    - Also includes night icons for potential use at night tracks (needs some more testing)
- Turn Indicator
    - A very basic overlay that shows current Turn
    - Turn data is set up by the user and uses a somewhat simple JSON system (feedback welcome)
    - Can use different data depending on game year (potential older game support in the future - low priority to add support for now)
    - Default Data for all default F1 25 tracks have been included (incl. Madrid, added via 2026 Season Pack DLC), based on official FIA track maps
- Fastest Sectors
    - Fully remade
    - Shows the current fastest sector times and driver names
    - Overlay visibility can be toggled in the Extended Controller
    - Data is cleared for every session
- Message Box (FIA Stewards)
    - Fully remade and improved
    - A popup which shows various events - Retirements, DRS switches (enabled/disabled), Penalties/Warnings, Red Flag, SC/VSC, Served Penalties
    - Uses a "FIFO" (First In, First Out) queue system so all events will be shown properly
    - Should only show messages for events that happen during sessions (Report as a bug if it's showing before session or after session (keep in mind after session may still display queued messages))
    - FORMATION LAP box also works as intended and uses the in-game event trigger instead
    - Added Overtake Mode Enabled/Disabled and Partial Active Aero Mode Enabled/Disabled messages (2026 regs events)
    - Fast Mode toggle in the Extended Controller, reduces display times for the popup in half (useful for busy sessions, especially useful in Multiplayer)
    - The "+10 seconds" display for Stop/Go time penalties can be disabled in the Extended Controller if required (will only display "PENALTY" that way)
    - Potential improvement in the future with more supported events (if there's interest) and possibly "custom" message setup
- Mini Leaderboard
    - Remade with some adjustments
    - Shows the Current focused Driver and two other Drivers
        - If the focused driver is in first place, then the driver is shown in the first row, with other rows showing drivers in 2nd and 3rd
        - If the focused driver is in last place, then the driver is shown in the last row, with the first and second row showing drivers one and two places above the focused driver
        - In other cases, the focused driver is shown in the middle, with driver one place ahead shown in the top row and driver one place behind shown in the bottom row
        - Only active drivers are considered for display
    - Decorations on the sides are infinitely animated
    - Also supports the Knockout Zone indicator for Qualifying (supports 2026 24 drivers grid size for Q1/SQ1)
- Session Info
    - Fully remade, with some improvements
    - Shows Event Name, Year, Current Session and Location
        - Event Name and Location are set by the track's JSON data file (same file as with Turn Indicator)
        - F2 can use a different Event Name, falls back to F1 Event Name if not found
            - Can also show different eventName per car year, so that you can have different event names for 2026 cars and 2025 cars, for example
        - Year can be set by JSON file or it will use game's year by default
            - Most of the non-default Teams have been set up to show the correct year (like F1 2026 or F2 2026 cars - these will trigger showing year "2026" instead)
    - Can be set to just be a toggle, or have automatic hiding (after 10 seconds)
        - Can be changed to show up for 10 seconds after every session start as well
    - Includes "alt" background flags for certain tracks
- Pit Window
    - Fully Remade
    - Shows your current tyre compound and the current scheduled pit window (during races)
        - The overlay only shows in race sessions; when no more pit stops are scheduled, Pit Window will be shown as "N/A"
    - Uses current tyre compound colors for various text and decorations
    - Has an automatic display option as well (same as in the original SimHub version)
        - The amount of seconds to be displayed and when to display it automatically can be adjusted in the Extended Controller
    - F2 support should be properly working as well (with F2 SuperSoft support)
- Car Damage
    - Fully Remade and Upgraded
    - Shows either current tyre wear or remaining tyre life (controlled through the Extended Controller)
    - Shows damage to Wings, Sidepods, Floor, Diffuser, Rear Wing, Engine (overall) and Brakes (note: brakes will likely be 0% all the time, but may be useful with some game mods...)
    - Can hide automatically after showing up (extra option toggle, controlled through Extended Controller)
        - Display length can now be controlled through Extended Controller
    - Can show up automatically on any car part damage received (any Wings (Front + Rear) or Diffuser damage, 25%+ damage on Sidepods and Floor)
        - Or it can show up on any damage - that will include tyre wear! (Will show up every 5% of highest worn tyre, additionally)
    - Driver Name uses textFit to fit the field and also uses Primary Color from the game (can be overwritten in JSON) or uses White color as default
    - Current Tyre Compound and Tyre Age are shown as well
    - In online, players with Restricted UDP Telemetry setting will show "NO DATA" grey overlay instead
    - Temperatures can be shown instead of damage levels (can be toggled in Extended Controller, shows Tyre Carcass, Brakes and Engine temperatures, with other parts still showing damage levels)
- Leaderboard ("Initials" version)
    - Original version, remade to the best of mine and AI abilities and extended to support up to 24 drivers
    - MFD pages are available (same as the original)
    - Resizing works as intended (Narrow - Pane 1, Short - Pane 2, Narrow+Short - Pane 3, Logo - Pane 4)
    - All original features are available, with a few improvements/fixes where applicable
    - Uses Initials for display
    - Driver Numbers display can either use images (.svg or .png) or use a fallback to text version
        - You can also use different Driver Number styles per team!
    - Flags Display is implemented and improved (displayed according to marshall post data, instead of local car data)
    - Time Remaining/Laps Remaining banner has also been implemented
    - Standings (Driver and Team) have been reimplemented
        - Support is added for up to 24 drivers and 12 teams display (with individual controls!)
        - You can use ID data for automatic assignment or add overrides for Drivers or Teams Logos and/or Names (in the DriverStandings.json or ConstructorStandings.json files)
        - Can be shown automatically during Formation Lap
        - Name displays use textFit library to fit names better for display
    - DRS Indicator was updated to also show "Overtake Active" Mode for 2026 F1 cars when enabled
    - textFit library implemented across multiple areas to fit the data better
    - Likely feature complete, may get a few improvements over time (and bugfixes)
- Leaderboard ("Last Name" version)
    - A fully remade version of the old "Last Name" version Leaderboard, with some upgrades
    - Feature list should be identical to the "Initials" version
        - The main change is that instead of Initials, it now shows Last Name/Display Name in full size
    - Implemented textFit library across multiple areas to help with fitting the data to properly display it with more space available
    - 24 drivers support is available as well
    - Uses the same controls in the Controller as the "Initials" version of the Leaderboard (Controller feature parity)
    - Might have some bugs remaining, I haven't fully tested out every single situation yet
- Driver Name
    - Fully Remade, with some personal fixes and improvements
    - Shows Driver's Name, Team Logo, Team Name and the current position for the driver
    - Offers 5 "variants" so far (same as original)
        - Number (default, shows Driver Number, in text form or in image form (can be selected through Extended Controller))
        - Race Leader (shows the "RACE LEADER" text for the driver if he is leading the race)
        - Race Story (shows data for Starting Position and Current Position during a race)
        - Personal Best Time (shows the best lap time for the driver and tyre compound used for that lap during non-race sessions; does not work in race sessions)
        - Chasing Driver Ahead (shows the driver who is ahead and which position we are going for in the race; if the driver is leading, Race Leader is triggered instead)
        - More variants may be added in the future, I'm open to ideas what could be shown here...
    - Somewhat unified, compared to the original version (original had 5 separate overlay versions, this is one base with 5 different information variants displayed)
    - Also has "automatic hiding" option (hides the overlay after 15 seconds, shows up again once another variant is toggled in the Extended Controller; feature can be enabled in Extended Controller as well)
- Driver Comparison (Driver Ahead & Behind)
    - Fully Remade and renamed, with some added new ideas as well, fitting the overlay
    - Same as in Original version, you can select between Interval display, Speed display and Lap Time Comparison display against either Car Ahead or Car Behind for the current active driver
    - "Driver Ahead" doesn't show if you're leading (P1), "Driver Behind" doesn't show if you're the last Active Driver
    - Interval (V1) only works in Race sessions and uses game's delta output to display the gap between two cars (Car Ahead and Active Driver, or Active Driver and Car Behind) 
    - Speed (V2) also only works in Race sessions and displays current speeds for both drivers in both KM/H and MPH (with priority selection in the Extended Controller)
        - DRS states are also displayed for non-F1 2026 cars (Grey - unavailable, White - available, Green - active)
        - For F1 2026 cars, Overtake Mode (OT) is displayed instead of DRS and should follow similar states (Blue/Cyan tint when OT is active for that car)
    - Lap Time Comparison (V3) works in any session and displays detailed lap time comparison against Driver Ahead or Driver Behind
        - Non-race session always compares Best Lap Times
        - You can toggle between comparing Best Lap Time and Last Lap Time during Race sessions
        - Last Lap Time only compares the laps that both drivers have completed - for example, if Driver Ahead has started Lap 14 and Current Active Driver is yet to complete Lap 13, Comparison will display Lap 12's comparison since both drivers have completed that lap. Once Current Active Driver completes Lap 13 and starts Lap 14, the comparison will switch to displaying Lap 13's comparison
    - New in Reworked project: Lap Time History (V4). It works only in races. This version compares and displays up to 4 Last Lap Times with Driver Ahead or Driver Behind.
        - Similar to Last Lap Time comparison, it only counts laps completed by both drivers
        - Latest lap is always on the right side
        - Deltas are also shown to display which driver was faster on which lap
    - Leader/Target Delta was also ported back to this version (old Fastest Sector Delta)
        - Non-race only
        - Separate button in the Extended Controller, displays Best Lap Time detailed comparison between Leader (P1) and Active Driver
        - In Knockout Sessions (Q1/Q2/SQ1/SQ2), if Active Driver is in the Knockout Zone, displays comparison against the last non-knockout position instead (behavior can be changed in the Extended Controller from Default to "Always Leader")
        - If Active Driver is in P1, then the comparison is displayed against P2 driver (same as in Original version)
    - Likely feature complete at the moment, but will update with bugfixes and potential improvements in due time
    - Size increased to likely fix/fit the original vision

## Overlay Controllers

- Original Controller
    - Not available currently, planned for 1.0 release
- Extended Controller
    - Self-made Controller, with the primary aim of introducing more functions or controls while keeping the setup relatively easy
    - Design updated to use a "tabbed" logic - meaning that main display functions and some important toggles are at the front and all the smaller settings are in a different tab
    - Expanded with various functionality from F1TV plugin settings (and personal ideas)
    - Has Help buttons for every option, explaining what each option does (with some visual aids as well)
    - Also offers a simple "Shutdown" button

## Debug overlays (for non-public use)

- Position Debug
    - Shows current position on track (meters)
    - Shows active turn data (if set up)
    - Shows track length
    - Will help some of you to adjust/make accurate Turn Indicator positions (or might assist with other things)

## Currently Working On

...

## Next Planned Overlay

Control Dashboard (the OG version)

## Not started

In no particular order:
- Battery Level (from older version, so might need some extra work)
- Control Dashboard (original version, likely saved for last)
- Race Classification (probably could use data sent from the game)
- Halo HUD (likely possible - I may have a try at it)

## Debatable

- Data Channel (haven't looked much into it so far)

## Future / Low Priority Ideas

- Stack "ability" for multiple overlays (Lap Timer, Pit Timer...)
- Custom Driver Target - ability to display data for non-focused driver
- Broadcast Dashboard (name pending) - a page for having all relevant information about the session in one convenient place, for Commentators and/or Broadcasters
- **MCP Server** - A locally running Model Context Protocol server that exposes live telemetry state (session, drivers, lap data, etc.) as queryable tools for AI-assisted debugging. Would allow direct inspection of live data during a session without having to manually relay debug page output. Suggested approach: add lightweight HTTP endpoints to `index.js` exposing in-memory state, then build a thin `mcp-server.js` wrapping those as MCP tools, registered via `.vscode/mcp.json`. (AI-written note - *editing note*)
- Low priority: Once completed to a satisfactory level, try to backport the overlays to older games with necessary fixes for them (F1 22-F1 23-F1-24)
- If anyone would agree, I would love to try and port other year designs as well (2025-2026 design, for example)