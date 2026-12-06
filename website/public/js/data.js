(function (global) {
    'use strict';

    const VEHICLES = [
        {
            id: 'supercar',
            name: 'Supercar Race',
            shortName: 'Supercar',
            envLabel: 'NEON CITY TRACK',
            envTag: 'Neon City',
            description: 'High-speed sports car tearing through a glowing neon city highway.',
            bannerGradient: 'linear-gradient(135deg, #0b132b 0%, #1d4ed8 55%, #00f0ff 100%)',
            defaultBody: '#1D4ED8',
            defaultTrim: '#00F0FF'
        },
        {
            id: 'speedboat',
            name: 'Speedboat Race',
            shortName: 'Speedboat',
            envLabel: 'OCEAN WAVE TRACK',
            envTag: 'Ocean Waves',
            description: 'Hydroplane racing speedboat slicing across ocean waves with water splashes.',
            bannerGradient: 'linear-gradient(135deg, #06183a 0%, #0284c7 55%, #22d3ee 100%)',
            defaultBody: '#0284C7',
            defaultTrim: '#22D3EE'
        },
        {
            id: 'motorcycle',
            name: 'Motorcycle Race',
            shortName: 'Motorcycle',
            envLabel: 'CYBER CIRCUIT TRACK',
            envTag: 'Racing Circuit',
            description: 'Agile sport motorcycle leaning into a futuristic high-speed cyber circuit.',
            bannerGradient: 'linear-gradient(135deg, #1b0a2e 0%, #9333ea 55%, #ff6b00 100%)',
            defaultBody: '#8B5CF6',
            defaultTrim: '#FF6B00'
        },
        {
            id: 'formula',
            name: 'Formula Race',
            shortName: 'Formula Car',
            envLabel: 'GRAND PRIX CIRCUIT',
            envTag: 'Pro Track',
            description: 'Open-wheel Formula racer built for apex precision and checkered glory.',
            bannerGradient: 'linear-gradient(135deg, #1f0a17 0%, #dc2626 55%, #facc15 100%)',
            defaultBody: '#FF2A54',
            defaultTrim: '#FACC15'
        },
        {
            id: 'aircraft',
            name: 'Air Race',
            shortName: 'Aircraft',
            envLabel: 'SKY STREAM TRACK',
            envTag: 'Sky & Clouds',
            description: 'Futuristic supersonic aircraft soaring past clouds and sky checkpoints.',
            bannerGradient: 'linear-gradient(135deg, #0f172a 0%, #0284c7 50%, #38bdf8 100%)',
            defaultBody: '#0EA5E9',
            defaultTrim: '#00F0FF'
        },
        {
            id: 'spaceship',
            name: 'Space Race',
            shortName: 'Spaceship',
            envLabel: 'DEEP GALAXY TRACK',
            envTag: 'Outer Space',
            description: 'Warp-drive starfighter blazing through distant stars, planets, and nebula dust.',
            bannerGradient: 'linear-gradient(135deg, #06081a 0%, #6d28d9 55%, #00f0ff 100%)',
            defaultBody: '#6D28D9',
            defaultTrim: '#00F0FF'
        }
    ];

    const VEHICLE_COLORS = [
        { id: 'default', label: 'Track Default', swatch: '#38BDF8', body: null, trim: null },
        { id: 'cyan', label: 'Electric Cyan', swatch: '#00F0FF', body: '#0284C7', trim: '#00F0FF' },
        { id: 'orange', label: 'Solar Orange', swatch: '#FF6B00', body: '#EA580C', trim: '#FACC15' },
        { id: 'crimson', label: 'Racing Crimson', swatch: '#FF2A54', body: '#DC2626', trim: '#FDE047' },
        { id: 'purple', label: 'Cyber Violet', swatch: '#A855F7', body: '#7C3AED', trim: '#E879F9' },
        { id: 'yellow', label: 'Volt Yellow', swatch: '#FACC15', body: '#CA8A04', trim: '#FEF08A' },
        { id: 'emerald', label: 'Neon Mint', swatch: '#10B981', body: '#059669', trim: '#6EE7B7' }
    ];

    const CONTENT_TYPES = [
        {
            id: 'sentence',
            label: 'Sentence',
            description: 'Short, punchy sprint line for quick accuracy bursts.'
        },
        {
            id: 'paragraph',
            label: 'Paragraph',
            description: 'Medium-length passage to build steady rhythm and flow.'
        },
        {
            id: 'random',
            label: 'Random Text',
            description: 'Unpredictable passage pulled from our racing vault.'
        }
    ];

    const DIFFICULTIES = [
        { id: 'easy', label: 'Easy', description: 'Clean everyday words and light punctuation.' },
        { id: 'medium', label: 'Medium', description: 'Balanced racing flow with varied phrasing.' },
        { id: 'hard', label: 'Hard', description: 'Technical terms, numbers, hyphens, and symbols.' }
    ];

    const DURATIONS = [
        { seconds: 30, label: '30 Seconds', tag: 'Turbo Sprint' },
        { seconds: 60, label: '60 Seconds', tag: 'Classic Race' },
        { seconds: 90, label: '90 Seconds', tag: 'Endurance Run' },
        { seconds: 120, label: '120 Seconds', tag: 'Championship' }
    ];

    const PASSAGES = {
        sentence: {
            easy: [
                'Fast fingers move across the bright blue keys as the sleek sports car races down the open road.',
                'Keep your eyes ahead and type each calm word with steady speed to cross the checkered flag first.',
                'Blue ocean waves sparkle under the warm sun while the racing boat speeds toward the far island.',
                'Bright stars shine above the dark track while clean typing pushes our fast machine forward.'
            ],
            medium: [
                'Electric blue neon lights flashed across the midnight track as the championship racer surged toward the checkered flag.',
                'Steady hands and sharp focus turn every clean keystroke into pure speed along the futuristic racing highway.',
                'Engines roared across the glowing canyon while twin turbo boosters launched the streamlined machine past every rival.',
                'Precision builds effortless velocity because calm rhythm always beats frantic mistakes on the final straightaway.'
            ],
            hard: [
                'At 148.5 mph, the twin-turbo GT-9 hit Sector 4 with 99.2% efficiency; telemetry confirmed zero slip!',
                'Protocol #7-Alpha engaged hyper-thrusters (8,400 RPM) while dodging 12 orbital asteroids in Zone-X.',
                'Formula apex telemetry—measured every 0.05s—balances downforce, brake-bias (54/46), and throttle curves.',
                'Cyber-circuit racers calibrate shift-points between 6,800-7,500 RPM before entering Turn #9!'
            ]
        },
        paragraph: {
            easy: [
                'Morning light spread across the clean track as six bright vehicles lined up at the start gate. Every calm word sent the racer forward along the smooth road, proving that steady practice and clear focus win races far better than rushing.',
                'Cool wind drifted over the quiet harbor while our blue speedboat skimmed lightly over small waves. With each clear line of text, the engine hummed a little stronger and carried the boat closer to the bright finish line.'
            ],
            medium: [
                'Rain glistened across the neon boulevard while six sleek racing machines lined up beneath the towering starting gantry. As green lights flashed overhead, fingers flew across mechanical keys, turning crisp accuracy into blistering acceleration down the electric highway toward the checkered finish line.',
                'Far beyond the upper atmosphere, silver wings cut cleanly through drifting clouds and glowing sky checkpoints. Every steady word pushed the airframe faster through thin mountain air, proving that patient rhythm and sharp concentration unlock championship speed when seconds matter most.'
            ],
            hard: [
                'Telemetry logs from Grand Prix Lap #14 recorded peak velocity at 318 km/h across Turn-3, while dual regenerative brakes recovered 2.4 MJ before the hairpin. Maintaining sub-120ms keystroke cadence—without sacrificing 95%+ accuracy—separates steady champions from reckless sprinters.',
                'Inside Orbit-7, plasma converters stabilized at 4,250 Kelvin as Starfighter V-84 navigated dense debris fields. Every precise semicolon, hyphen, and capitalized coordinate kept shields locked at 100% through Sector-9!'
            ]
        }
    };

    function pickPassage(contentType, previousText, difficulty = 'medium') {
        const diff = DIFFICULTIES.some((d) => d.id === difficulty) ? difficulty : 'medium';
        let pool;

        if (contentType === 'sentence') {
            pool = PASSAGES.sentence[diff];
        } else if (contentType === 'paragraph') {
            pool = PASSAGES.paragraph[diff];
        } else {
            pool = PASSAGES.paragraph[diff].concat(PASSAGES.sentence[diff]);
        }

        if (pool.length === 1) return pool[0];

        let candidate = pool[Math.floor(Math.random() * pool.length)];
        let guard = 0;
        while (candidate === previousText && guard < 12) {
            candidate = pool[Math.floor(Math.random() * pool.length)];
            guard++;
        }
        return candidate;
    }

    function pickDailyPassage(seed, contentType, difficulty) {
        const diff = DIFFICULTIES.some((d) => d.id === difficulty) ? difficulty : 'medium';
        const pool = contentType === 'sentence' ? PASSAGES.sentence[diff] : PASSAGES.paragraph[diff];
        return pool[Math.abs(seed || 0) % pool.length];
    }

    function getVehicleById(id) {
        return VEHICLES.find((v) => v.id === id) || VEHICLES[0];
    }

    function getVehicleColors(vehicleId, colorId) {
        const v = getVehicleById(vehicleId);
        const livery = VEHICLE_COLORS.find((c) => c.id === colorId);
        if (!livery || livery.id === 'default') {
            return { body: v.defaultBody, trim: v.defaultTrim, label: 'Track Default' };
        }
        return { body: livery.body, trim: livery.trim, label: livery.label };
    }

    function getContentTypeById(id) {
        return CONTENT_TYPES.find((c) => c.id === id) || CONTENT_TYPES[0];
    }

    function getDifficultyById(id) {
        return DIFFICULTIES.find((d) => d.id === id) || DIFFICULTIES[1];
    }

    global.TypeStormData = {
        VEHICLES,
        VEHICLE_COLORS,
        CONTENT_TYPES,
        DIFFICULTIES,
        DURATIONS,
        pickPassage,
        pickDailyPassage,
        getVehicleById,
        getVehicleColors,
        getContentTypeById,
        getDifficultyById
    };
})(window);
