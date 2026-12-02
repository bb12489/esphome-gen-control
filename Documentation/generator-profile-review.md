# Generator relay profiles for review

The [Third-party hookup library](https://third-partyelectronics.com/content/product_pdfs/All%20Hookup%20Diagrams%20Merged.pdf) has 348 pages. The [searchable CSV index](third-party-diagram-index.csv) contains all 336 PDF bookmarks with direct page links. Bookmarks include alternative harnesses, inverter-side interfaces, accessories, and an index. The count is of bookmarks, not supported models. The following adaptations are proposed installation profiles for our four-relay board. None has been tested on the listed machine.

## Candidates for the existing maintained two-wire profile

All three use K3 COM/NO to convey an isolated run request. The OEM controller handles cranking. K1, K2, and K4 have no role. Before adding a model to the UI, record its run-only feedback source, time from request to confirmed run under cold conditions, and behavior when the request opens during preheat or cooldown. Our current generic confirmation window is 15 seconds; a late indication can cause a retry that interrupts a valid start. Control-side compatibility alone does not validate that window.

| Model and installation | Relay adaptation | Open question and source |
|---|---|---|
| Multiquip DCA25SSIU4F, 60 Hz, manual rev. 13 | K3 closes the remote-start contact in AUTO with engine speed HIGH. The OEM preheats and starts. Opening the contact requests stop. | Best documented start **and** stop behavior. Measure preheat plus run-confirmation delay. [OEM procedure, p. 36](https://www.multiquip.com/multiquip/pdfs/DCA25SSIU4F_60_hz_rev_13_ops_manual.pdf#page=36) · [Engine schematic, p. 54](https://service.multiquip.com/pdfs/DCA25SSIU4F-60-hz-rev-13-ops-manual.pdf#page=54) |
| Kohler 14RESA with RDC2 | K3 closes remote-switch terminals 3 and 4 in AUTO. Opening requests stop. | Verify transfer-switch arrangement and unloaded cooldown. [OEM manual §2.4](https://resources.kohler.com/power/kohler/residential/pdf/tp6804.pdf#page=24) · [Existing installation notes](dashboard-setup-guide.md#kohler-14resa-with-rdc2) |
| WINCO ULPSS8B2W/E | Use K3 as the dry contact between the specified start terminal (22/23) and battery negative (1). | Manufacturer confirms the closure and two-wire interface. Verify the matching schematic, terminal marking and release/cooldown behavior on the installation. [WINCO model-specific support and downloads](https://www.wincogen.com/product/support-for-model-ulpss8b2we/) |

## Third-party drawings translated to proposed relay roles

Every Third-party sheet labels which controller relay contact each generator wire lands on, so the mapping to our board comes straight from the drawings. The controller-mini has two dry NO contacts: **K1 on terminals 13/14** and **K2 on 15/16**. Terminal 6 sets the mode: open selects momentary start/stop, ground selects maintained start/stop, and +12 V selects key-switch mode (K1 cranks, K2 holds ignition). The full controller used on the Kubota sheet has five contacts: glow plug 20/21, crank 22/23, ignition 24/25, shutdown 26/27, and load 28/29.

| Drawing | controller mode | controller contact → our relay | Firmware fit |
|---|---|---|---|
| Onan HGJBB p. 281 | Momentary | K1 13/14 (P2 C–A) → K1; K2 15/16 (P2 B–A) → K2 | Momentary preset |
| Honda EU3000is p. 160 | Momentary | K1 13/14 (ST–BAT+) → K1; K2 15/16 (IG–E) → K2 | Momentary preset |
| Generac GP6500E p. 94 | Momentary | K1 13/14 (ST–E, fused) → K1; K2 15/16 (IG–E) → K2 | Momentary preset |
| Champion 100165 p. 35 | Momentary | K1 13/14 (1–2) → K1; K2 15/16 (fused B+ to two pilot-relay coils) → K2 | Momentary preset with external pilot relays |
| Honda EU7000is p. 171 | Key switch | K1 13/14 (PUSH SW2–GND) → K1; K2 15/16 (MAIN SW–MAIN SW 2) → K3 | Key switch preset |
| Yamaha EF4500iSDE p. 334 | Key switch | K1 13/14 (B+–ST) → K1; K2's B+ to ON pilot relay → K3; K2 15/16 (shutdown-relay coils) → K2 | Key switch preset |
| Kubota GL11000 p. 221 | Full controller | Glow 20/21 → K4; crank 22/23 → K1; ignition 24/25 → K3 (all commons to terminal 30) | Key switch preset with K4 preheat |

The interactive [wiring guide](wiring-guide.html) (also the dashboard's **Wiring guide** tab) shows each of these as a step-by-step relay procedure with harness colors.

K numbers below refer to **our board**. The assignments in this table are design proposals. The existing momentary profile applies one fixed pulse length to both outputs. A diagram showing separate start and stop contacts alone does not establish that one short pulse is sufficient.

| Generator and specific drawing | Proposed board profile | What has to change or be verified |
|---|---|---|
| Cummins Onan HGJBB-112xA, 2.8 kW | K1 closes P2 C–A for start, K2 closes B–A for stop, as depicted on the Third-party sheet. | Closest separate-contact candidate. Confirm connector orientation against the exact OEM spec, crank-hold and stop/prime duration, and an isolated run signal. Third-party uses AC frequency feedback. [Drawing p. 281](https://third-partyelectronics.com/content/product_pdfs/All%20Hookup%20Diagrams%20Merged.pdf#page=281) · [Cummins installation manual, fig. 21](https://www.cummins.com/sites/default/files/rv-manuals/A031C172.pdf#page=40) |
| Honda EU3000is, DC receptacle variant | K1 bridges BAT+ to ST to crank. K2 bridges IG to E to stop. Keep the two contact circuits electrically independent. | Add bounded crank-until-running with prompt release. Verify stop-hold time and condition the receptacle signal for our input. Distinct alternatives appear on pp. 161–163. [Drawing p. 160](https://third-partyelectronics.com/content/product_pdfs/All%20Hookup%20Diagrams%20Merged.pdf#page=160) · [Honda serial-specific manuals](https://powerequipment.honda.com/support/owners-manuals/generators/eu) |
| Honda EU7000is, pilot-lamp variant | Candidate K3 maintained main-switch contact plus K1 momentary push-switch contact. Stop releases the maintained contact. | Uses the key switch preset. Needs pilot-lamp signal conditioning and verification of local/manual operation. Match the exact serial range and harness. [Drawing p. 171](https://third-partyelectronics.com/content/product_pdfs/All%20Hookup%20Diagrams%20Merged.pdf#page=171) · [Honda shop manual and CO-Minder supplement](https://publications.powerequipment.honda.com/details/61Z37000E6) |
| Champion 100165 | K1 start request; a coordinated stop output must operate independent contacts for ignition and fuel shutdown. | Specify the external pilot-relay harness and ratings. Do not bridge the two shutdown circuits together. Verify crank release and independent run feedback. [Drawing p. 35](https://third-partyelectronics.com/content/product_pdfs/All%20Hookup%20Diagrams%20Merged.pdf#page=35) |
| Kubota GL11000-USA diesel | Candidate K3 ignition, K4 preheat and K1 crank, operating the machine’s control circuits. | Uses the key switch preset with K4 preheat. Set preheat and crank limits from OEM timing, and adapt run feedback. The drawing uses the generator’s internal high-current relays. [Drawing p. 221](https://third-partyelectronics.com/content/product_pdfs/All%20Hookup%20Diagrams%20Merged.pdf#page=221) |

The Third-party WiFi manual also lists recommended controller families for additional makes. Use this as a discovery aid. A controller preset name does not specify the generator connector, drive circuit, or feedback interface. [Third-party preset table, p. 19](https://third-partyelectronics.com/content/product_pdfs/controller-Wifi.pdf#page=19)

## Review decision

Start with an owner of one of the three maintained-contact machines, then recruit an HGJBB or EU3000is owner to qualify the first separate-contact installation. For each, record the model/spec or serial range, exact drawing, de-energized contact states, stopped/running feedback measurements and observed start/stop times. Check loss of feedback, stop during start and retention of OEM manual control. The current board expects safe low-voltage DC feedback on INA3221 channel 1, above 10 V while running. Never connect the AC lines shown on controller frequency inputs to the INA3221 or ESP32.
