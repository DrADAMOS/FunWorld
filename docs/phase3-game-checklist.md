# FunWorld Phase 3 - 69 Activity Interactive Checklist

Branch: `audit/stability-hardening-20261208`
Commit at start: `ebe9f17`

Status meanings:
- PASS: launched on device and normal/incorrect/restart/back/completion behavior was interactively exercised where supported.
- FAIL: launched but reproduced a defect.
- BLOCKED: implementation or required fixture prevents testing.
- NOT TESTED: no interactive device evidence.

| # | Activity ID | Title | Source group | Status | Evidence |
|---:|---|---|---|---|---|
| 1 | puzzle | Puzzle | Legacy | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 2 | match | Memory match | Legacy | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 3 | guess | Who am I? | Legacy | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 4 | world-explorer | World Explorer | Unified | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 5 | alphabet-safari | Alphabet Safari | Unified | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/alphabet-safari.png |
| 6 | word-crafter | Word Crafter | Unified | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 7 | maze-explorer | Maze Explorer | Unified | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 8 | pattern-detective | Pattern Detective | Unified | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 9 | ten-quest | Ten Quest Expedition | Unified | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 10 | num-builder | Number Builder | Unified | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 11 | memory-expedition | Memory Expedition | Unified | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/memory-expedition.png |
| 12 | cosmic-ttt | Cosmic Tic-Tac-Toe | Unified | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 13 | clock-master | Clock Master | Unified | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 14 | fw_math_factory | Math Factory | G1 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 15 | fw_letter_catcher | Letter Catcher | G1 | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/fw_letter_catcher.png |
| 16 | fw_shape_builder | Shape Builder | G1 | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 17 | fw_spot_difference | Spot the Difference | G1 | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/fw_spot_difference.png |
| 18 | fw_color_detective | Color Detective | G1 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 19 | fw_world_explorer_2 | World Explorer 2 | G1 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 20 | fw_water_cycle | Water Cycle | G1 | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 21 | fw_royal_checkers | Royal Checkers | G1 | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 22 | fw_math_bakery | Math Bakery | G2 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 23 | fw_number_train | Number Train | G2 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 24 | fw_equation_builder | Equation Builder | G2 | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 25 | fw_logic_locks | Logic Locks | G2 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 26 | fw_word_detective | Word Detective | G2 | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/fw_word_detective.png |
| 27 | fw_sentence_builder | Sentence Builder | G2 | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 28 | fw_sound_letter | Sound and Letter Hunt | G2 | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/fw_sound_letter.png |
| 29 | fw_energy_lab | Energy Lab | G2 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 30 | fw_eco_builder | Eco Builder | G2 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 31 | fw_science_sorter | Science Sorter | G2 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 32 | fw_map_explorer | Map Explorer | G2 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 33 | fw_culture_quest | Culture Quest | G2 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 34 | fw_pipe_flow | Pipe Flow | G3 | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 35 | fw_shadow_match | Shadow Match | G3 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 36 | fw_tangram_studio | Tangram Studio | G3 | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 37 | fw_pixel_artist | Pixel Artist | G3 | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 38 | fw_rhythm_memory | Rhythm Memory | G3 | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 39 | fw_traffic_controller | Traffic Controller | G3 | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 40 | fw_bridge_builder | Bridge Builder | G3 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 41 | fw_magnet_lab | Magnet Lab | G3 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 42 | fw_waterworks | Waterworks | G3 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 43 | fw_space_landing | Space Landing | G3 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 44 | fw_roman_numbers | Roman Numbers | G3 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 45 | fw_connect_four | Mini Connect Four | G3 | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 46 | fw_color_mixer | Color Mixer | G4 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 47 | fw_animal_habitat | Animal Habitat | G4 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 48 | fw_food_chain | Food Chain | G4 | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 49 | fw_solar_system | Solar System | G4 | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/fw_solar_system.png |
| 50 | fw_clock_workshop | Clock Workshop | G4 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 51 | fw_money_match | Money Match | G4 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 52 | fw_fraction_pizza | Fraction Pizza | G4 | PASS | Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors. |
| 53 | fw_measure_lab | Measure Lab | G4 | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/fw_measure_lab.png |
| 54 | fw_direction_navigator | Direction Navigator | G4 | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/fw_direction_navigator.png |
| 55 | fw_find_intruder | Find the Intruder | G4 | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/fw_find_intruder.png |
| 56 | fw_animal_facts | Animal Facts | G4 | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/fw_animal_facts.png |
| 57 | fw_pattern_orchestra | Pattern Orchestra | G4 | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/fw_pattern_orchestra.png |
| 58 | count | Count | More | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 59 | math | Arithmetic | More | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 60 | letters | Letters | More | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/letters.png |
| 61 | odd | Odd One Out | More | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/odd.png |
| 62 | pattern | Pattern | More | FAIL | Live CDP failure: Failed to load resource: net::ERR_FILE_NOT_FOUND; Failed to load resource: net::ERR_FILE_NOT_FOUND; screenshot artifacts/phase3/pattern.png |
| 63 | colors | Colors and Shapes | More | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 64 | order | Number Order | More | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 65 | memory | Memory Colors | More | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 66 | bubbles | Bubbles | More | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 67 | sudoku | Sudoku | Games2 | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 68 | chess | Chess | Games2 | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
| 69 | backgammon | Backgammon | Board | NOT TESTED | Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay. |
