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
            accent: '#00F0FF',
            secondary: '#2563EB'
        },
        {
            id: 'speedboat',
            name: 'Speedboat Race',
            shortName: 'Speedboat',
            envLabel: 'OCEAN WAVE TRACK',
            envTag: 'Ocean Waves',
            description: 'Hydroplane racing speedboat slicing across ocean waves with water splashes.',
            bannerGradient: 'linear-gradient(135deg, #06183a 0%, #0284c7 55%, #22d3ee 100%)',
            accent: '#22D3EE',
            secondary: '#0EA5E9'
        },
        {
            id: 'motorcycle',
            name: 'Motorcycle Race',
            shortName: 'Motorcycle',
            envLabel: 'CYBER CIRCUIT TRACK',
            envTag: 'Racing Circuit',
            description: 'Agile sport motorcycle leaning into a futuristic high-speed cyber circuit.',
            bannerGradient: 'linear-gradient(135deg, #1b0a2e 0%, #9333ea 55%, #ff6b00 100%)',
            accent: '#FF6B00',
            secondary: '#A855F7'
        },
        {
            id: 'formula',
            name: 'Formula Race',
            shortName: 'Formula Car',
            envLabel: 'GRAND PRIX CIRCUIT',
            envTag: 'Pro Track',
            description: 'Open-wheel Formula racer built for apex precision and checkered glory.',
            bannerGradient: 'linear-gradient(135deg, #1f0a17 0%, #dc2626 55%, #facc15 100%)',
            accent: '#FF2A54',
            secondary: '#FACC15'
        },
        {
            id: 'aircraft',
            name: 'Air Race',
            shortName: 'Aircraft',
            envLabel: 'SKY STREAM TRACK',
            envTag: 'Sky & Clouds',
            description: 'Futuristic supersonic aircraft soaring past clouds and sky checkpoints.',
            bannerGradient: 'linear-gradient(135deg, #0f172a 0%, #0284c7 50%, #38bdf8 100%)',
            accent: '#38BDF8',
            secondary: '#FACC15'
        },
        {
            id: 'spaceship',
            name: 'Space Race',
            shortName: 'Spaceship',
            envLabel: 'DEEP GALAXY TRACK',
            envTag: 'Outer Space',
            description: 'Warp-drive starfighter blazing through distant stars, planets, and nebula dust.',
            bannerGradient: 'linear-gradient(135deg, #06081a 0%, #6d28d9 55%, #00f0ff 100%)',
            accent: '#A855F7',
            secondary: '#00F0FF'
        }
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

    const DURATIONS = [
        { seconds: 30, label: '30 Seconds', tag: 'Turbo Sprint' },
        { seconds: 60, label: '60 Seconds', tag: 'Classic Race' },
        { seconds: 90, label: '90 Seconds', tag: 'Endurance Run' },
        { seconds: 120, label: '120 Seconds', tag: 'Championship' }
    ];

    const PASSAGES = {
        sentence: [
            'Electric blue neon lights flashed across the midnight track as the championship racer surged toward the checkered flag.',
            'Steady hands and sharp focus turn every clean keystroke into pure speed along the futuristic racing highway.',
            'Engines roared across the glowing canyon while twin turbo boosters launched the streamlined machine past every rival.',
            'Precision builds effortless velocity because calm rhythm always beats frantic mistakes on the final straightaway.',
            'Bright sparks trailed behind the carbon chassis as the clock ticked down toward a brand new personal speed record.'
        ],
        paragraph: [
            'Rain glistened across the neon boulevard while six sleek racing machines lined up beneath the towering starting gantry. As green lights flashed overhead, fingers flew across mechanical keys, turning crisp accuracy into blistering acceleration down the electric highway toward the checkered finish line.',
            'Far beyond the upper atmosphere, silver wings cut cleanly through drifting clouds and glowing sky checkpoints. Every steady word pushed the airframe faster through thin mountain air, proving that patient rhythm and sharp concentration unlock championship speed when seconds matter most.',
            'Deep inside the cosmic sector, twin plasma thrusters ignited against a backdrop of purple nebulae and spinning ringed planets. Racers charted their course word by word, dodging stray errors and riding clean streaks of accuracy toward the distant galaxy finish beacon.'
        ],
        random: [
            'High-speed hydroplanes carved bright cyan trails across open ocean swells as salt spray sparkled beneath golden stadium spotlights. Timing every turn required calm breathing, fast eyes, and unwavering focus from start to finish.',
            'Underneath the towering grandstands of the midnight circuit, formula tires gripped warm asphalt through every sweeping apex. Each clean phrase shaved precious tenths off the lap timer while cheering crowds watched the gap disappear.',
            'Neon chevrons pulsed along the cyber circuit as sport motorcycles leaned low into tight corners, chasing the illuminated horizon. True speed comes not from rushing blindly, but from flowing smoothly from one word straight into the next.',
            'Across starlit orbital lanes and shimmering city bridges, champions train every day to sharpen both mind and muscle memory. Keep your posture relaxed, trust your eyes one word ahead, and accelerate past your own best time.'
        ]
    };

    function pickPassage(contentType, previousText) {
        let pool;
        if (contentType === 'sentence') {
            pool = PASSAGES.sentence;
        } else if (contentType === 'paragraph') {
            pool = PASSAGES.paragraph;
        } else {
            pool = PASSAGES.random.concat(PASSAGES.paragraph, PASSAGES.sentence);
        }

        if (pool.length === 1) {
            return pool[0];
        }
        let candidate = pool[Math.floor(Math.random() * pool.length)];
        let guard = 0;
        while (candidate === previousText && guard < 10) {
            candidate = pool[Math.floor(Math.random() * pool.length)];
            guard++;
        }
        return candidate;
    }

    function getVehicleById(id) {
        return VEHICLES.find((v) => v.id === id) || VEHICLES[0];
    }

    function getContentTypeById(id) {
        return CONTENT_TYPES.find((c) => c.id === id) || CONTENT_TYPES[0];
    }

    global.TypeStormData = {
        VEHICLES,
        CONTENT_TYPES,
        DURATIONS,
        pickPassage,
        getVehicleById,
        getContentTypeById
    };
})(window);
