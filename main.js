
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ========================================
// 1. SCENE, CAMERA AND RENDERER
// ========================================

const container = document.getElementById('sceneContainer');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xc9dce2);
scene.fog = new THREE.Fog(0xc9dce2, 38, 95);

const camera = new THREE.PerspectiveCamera(
    43,
    container.clientWidth / container.clientHeight,
    0.1,
    250
);

camera.position.set(17, 12, 19);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

container.appendChild(renderer.domElement);


// ========================================
// 2. CAMERA CONTROLS
// ========================================

const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 7;
controls.maxDistance = 48;
controls.maxPolarAngle = Math.PI * 0.49;

controls.target.set(0, 1.2, 0);


// ========================================
// 3. LIGHTING
// ========================================

scene.add(
    new THREE.HemisphereLight(
        0xeaf7ff,
        0x6b6255,
        2.0
    )
);

const sun = new THREE.DirectionalLight(
    0xfff0d8,
    2.4
);

sun.position.set(-12, 22, 12);
sun.castShadow = true;

sun.shadow.mapSize.set(2048, 2048);

sun.shadow.camera.left = -25;
sun.shadow.camera.right = 25;
sun.shadow.camera.top = 25;
sun.shadow.camera.bottom = -25;

scene.add(sun);


// ========================================
// 4. MATERIALS AND COLORS
// ========================================

const mats = {

    concrete: new THREE.MeshStandardMaterial({
        color: 0x999995,
        roughness: 0.88
    }),

    concreteLight: new THREE.MeshStandardMaterial({
        color: 0xb3b2ac,
        roughness: 0.85
    }),

    concreteDark: new THREE.MeshStandardMaterial({
        color: 0x777b79,
        roughness: 0.9
    }),

    steel: new THREE.MeshStandardMaterial({
        color: 0x465a63,
        metalness: 0.72,
        roughness: 0.36
    }),

    steelLight: new THREE.MeshStandardMaterial({
        color: 0x91a2a7,
        metalness: 0.7,
        roughness: 0.32
    }),

    earth: new THREE.MeshStandardMaterial({
        color: 0x88775d,
        roughness: 1
    }),

    grass: new THREE.MeshStandardMaterial({
        color: 0x617b55,
        roughness: 1
    }),

    water: new THREE.MeshPhysicalMaterial({
        color: 0x348eaa,
        roughness: 0.22,
        metalness: 0.08,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide
    }),

    waterFall: new THREE.MeshPhysicalMaterial({
        color: 0x9bd9e5,
        roughness: 0.16,
        metalness: 0.03,
        transparent: true,
        opacity: 0.76,
        side: THREE.DoubleSide
    }),

    dark: new THREE.MeshStandardMaterial({
        color: 0x29383d,
        roughness: 0.7
    })
};


// ========================================
// 5. CONSTRUCTION GROUPS
// ========================================

const groups = {};

[
    'site',
    'investigation',
    'cofferdam',
    'foundation',
    'piers',
    'crest',
    'gates',
    'stilling',
    'underSluices',
    'guideBanks',
    'water'

].forEach(name => {

    groups[name] = new THREE.Group();

    scene.add(groups[name]);

});


// ========================================
// 6. BASIC 3D OBJECT FUNCTIONS
// ========================================

function box(
    parent,
    x, y, z,
    sx, sy, sz,
    material,
    name = ''
) {

    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(sx, sy, sz),
        material
    );

    mesh.position.set(x, y, z);

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    if (name) mesh.name = name;

    parent.add(mesh);

    return mesh;
}


function cylinder(
    parent,
    x, y, z,
    rTop, rBottom,
    height,
    material,
    segments = 16
) {

    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(
            rTop,
            rBottom,
            height,
            segments
        ),
        material
    );

    mesh.position.set(x, y, z);

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);

    return mesh;
}


// ========================================
// 7. ENGINEERING LABELS
// ========================================

const labelSprites = [];

function roundRect(ctx, x, y, w, h, r) {

    ctx.beginPath();

    ctx.moveTo(x + r, y);

    ctx.arcTo(x + w, y, x + w, y + h, r);

    ctx.arcTo(x + w, y + h, x, y + h, r);

    ctx.arcTo(x, y + h, x, y, r);

    ctx.arcTo(x, y, x + w, y, r);

    ctx.closePath();
}


function label(text, position) {

    const canvas = document.createElement('canvas');

    canvas.width = 512;
    canvas.height = 112;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = 'rgba(255,255,255,0.93)';
    ctx.strokeStyle = 'rgba(45,75,83,0.45)';
    ctx.lineWidth = 4;

    roundRect(ctx, 5, 5, 502, 102, 18);

    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#263c45';
    ctx.font = 'bold 35px Arial';
    ctx.textAlign = 'center';

    ctx.fillText(text, 256, 69);

    const texture = new THREE.CanvasTexture(canvas);

    const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            depthTest: false
        })
    );

    sprite.position.copy(position);
    sprite.scale.set(3.6, 0.79, 1);

    labelSprites.push(sprite);

    scene.add(sprite);

    return sprite;
}



 // ========================================
 // 8. NATURAL RIVER VALLEY - FLAT SIDES
 // ========================================

box(
    groups.site,
    0, -0.75, 0,
    42, 0.8, 34,
    mats.earth,
    'River Bed'
);

// Flat left riverbank
box(
    groups.site,
    -18, -0.15, 0,
    7, 0.5, 34,
    mats.grass,
    'Left Flat Riverbank'
);

// Flat right riverbank
box(
    groups.site,
    18, -0.15, 0,
    7, 0.5, 34,
    mats.grass,
    'Right Flat Riverbank'
);



// ========================================
// 9. GEOLOGICAL INVESTIGATION
// ========================================

for (let x = -13; x <= 13; x += 6.5) {

    cylinder(
        groups.investigation,
        x, 0.4, -5,
        0.12, 0.12, 1.8,
        mats.steelLight,
        12
    );

    cylinder(
        groups.investigation,
        x, -0.55, -5,
        0.07, 0.07, 0.5,
        mats.dark,
        12
    );

    box(
        groups.investigation,
        x, 1.35, -5,
        0.8, 0.12, 0.8,
        mats.concreteLight
    );

}


// ========================================
// 10. COFFERDAM
// ========================================

box(
    groups.cofferdam,
    0, 0.1, -8,
    31, 1.3, 1.2,
    mats.earth
);

box(
    groups.cofferdam,
    0, 0.1, 8,
    31, 1.3, 1.2,
    mats.earth
);

for (let x = -14; x <= 14; x += 2) {

    box(
        groups.cofferdam,
        x, 0.9, -8,
        0.12, 0.5, 1.35,
        mats.concreteDark
    );

}


// ========================================
// 11. FOUNDATION
// ========================================

box(
    groups.foundation,
    0, -0.12, 0,
    31, 0.5, 5.3,
    mats.concreteDark,
    'Foundation Raft'
);

box(
    groups.foundation,
    0, -0.65, -2.45,
    31, 0.75, 0.35,
    mats.concreteLight,
    'Cutoff Wall'
);

box(
    groups.foundation,
    0, -0.65, 2.45,
    31, 0.75, 0.35,
    mats.concreteLight,
    'Cutoff Wall'
);


// ========================================
// 12. PIERS AND TOP DECK
// ========================================

const pierXs = [
    -13.5, -9, -4.5, 0, 4.5, 9, 13.5
];

pierXs.forEach((x, i) => {

    box(
        groups.piers,
        x, 1.45, 0,
        0.78, 3.1, 4.5,
        mats.concrete,
        `Pier ${i + 1}`
    );

    box(
        groups.piers,
        x, 3.12, 0,
        1.0, 0.24, 4.8,
        mats.concreteLight
    );

});


box(
    groups.piers,
    0, 3.45, 0,
    31, 0.42, 5.1,
    mats.concreteLight,
    'Top Bridge Deck'
);

box(
    groups.piers,
    0, 3.72, -1.95,
    31, 0.18, 0.22,
    mats.steel
);


// ========================================
// 13. WEIR CREST
// ========================================

box(
    groups.crest,
    0, 0.18, 0,
    31, 0.5, 1.0,
    mats.concreteLight,
    'Weir Crest'
);

for (let x = -11.25; x <= 11.25; x += 4.5) {

    box(
        groups.crest,
        x, 0.48, 0,
        3.65, 0.12, 1.15,
        mats.concreteDark
    );

}


// ========================================
// 14. STEEL GATES
// ========================================

const gateXs = [];

for (let x = -11.25; x <= 11.25; x += 4.5) {

    gateXs.push(x);

}

gateXs.forEach((x, i) => {

    box(
        groups.gates,
        x, 2.1, -0.15,
        3.55, 1.75, 0.18,
        mats.steel,
        `Gate ${i + 1}`
    );

    box(
        groups.gates,
        x, 3.08, -0.15,
        3.8, 0.12, 0.3,
        mats.steelLight
    );

    for (let j = -1; j <= 1; j++) {

        box(
            groups.gates,
            x + j * 0.85,
            2.1, -0.27,
            0.055, 1.5, 0.08,
            mats.steelLight
        );

    }

    box(
        groups.gates,
        x, 3.48, -0.15,
        0.65, 0.35, 0.55,
        mats.steel
    );

});


// ========================================
// 15. STILLING BASIN
// ========================================

box(
    groups.stilling,
    0, -0.15, 4,
    31, 0.35, 5,
    mats.concreteDark,
    'Stilling Basin'
);

for (let x = -12; x <= 12; x += 3) {

    box(
        groups.stilling,
        x, 0.12, 2.2,
        0.65, 0.5, 0.65,
        mats.concreteLight
    );

    box(
        groups.stilling,
        x, 0.12, 5.2,
        0.65, 0.5, 0.65,
        mats.concreteLight
    );

}

box(
    groups.stilling,
    0, 0.28, 6.25,
    31, 0.55, 0.55,
    mats.concrete
);


// ========================================
// 16. UNDER-SLUICES AND FISH PASSAGE
// ========================================

box(
    groups.underSluices,
    -14.9, 0.85, 0,
    1.6, 2.1, 4.8,
    mats.concreteDark
);

for (let i = 0; i < 5; i++) {

    box(
        groups.underSluices,
        15.5 + i * 0.55,
        0.05,
        3.3 + i * 0.55,
        0.35, 0.22, 1.4,
        mats.concreteLight
    );

}


// ========================================
// 17. GUIDE BANKS
// ========================================

function makeGuideBank(parent, x, z, angle) {

    const g = new THREE.Group();

    g.position.set(x, 0, z);
    g.rotation.y = angle;

    parent.add(g);

    box(
        g,
        0, 0.4, 0,
        2.2, 0.8, 10,
        mats.earth
    );

    box(
        g,
        0, 0.88, 0,
        2.35, 0.12, 10,
        mats.concreteLight
    );

}

makeGuideBank(groups.guideBanks, -17, -8, -0.35);
makeGuideBank(groups.guideBanks, 17, -8, 0.35);
makeGuideBank(groups.guideBanks, -17, 9, 0.35);
makeGuideBank(groups.guideBanks, 17, 9, -0.35);


// ========================================
// 18. WATER SURFACE
// ========================================

const upstreamWater = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 10, 42, 18),
    mats.water
);

upstreamWater.rotation.x = -Math.PI / 2;
upstreamWater.position.set(0, 2.65, -5.8);

groups.water.add(upstreamWater);


const downstreamWater = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 14, 45, 18),
    mats.water
);

downstreamWater.rotation.x = -Math.PI / 2;
downstreamWater.position.set(0, -0.05, 11.2);

groups.water.add(downstreamWater);


// ========================================
// 19. FALLING WATER FROM GATES
// ========================================

const falls = [];

gateXs.forEach((x) => {

    const geometry = new THREE.PlaneGeometry(
        3.45,
        2.55,
        18,
        22
    );

    const mesh = new THREE.Mesh(
        geometry,
        mats.waterFall
    );

    mesh.position.set(x, 1.35, 1.45);

    groups.water.add(mesh);

    falls.push({
        mesh,
        base: geometry.attributes.position.array.slice()
    });

});


// ========================================
// 20. ENGINEERING LABELS
// ========================================

label('GATES', new THREE.Vector3(-7, 4.6, -0.3));

label('PIERS', new THREE.Vector3(0, 5, 0));

label('WEIR CREST', new THREE.Vector3(7, 2, 0.5));

label('STILLING BASIN', new THREE.Vector3(0, 1.2, 6.4));

label('UNDER-SLUICES', new THREE.Vector3(-15, 3.1, 2.4));

label('GUIDE BANKS', new THREE.Vector3(18, 2, -8));

label('UPSTREAM FLOW', new THREE.Vector3(0, 3.2, -10));


// ========================================
// 21. CONSTRUCTION STAGES
// ========================================

const stages = [

    {
        title: 'Natural River Valley / Site Selection',
        desc: 'The river reach is studied to identify a suitable location for the barrage.',
        what: 'Site and river reach',
        why: 'Suitable foundation and river alignment',
        groups: ['site']
    },

    {
        title: 'Geological Investigation & Foundation Preparation',
        desc: 'Boreholes and soil or rock investigations help establish the condition of the river bed.',
        what: 'Subsurface investigation points',
        why: 'Check bearing capacity and seepage conditions',
        groups: ['site', 'investigation']
    },

    {
        title: 'Cofferdam / Diversion of River',
        desc: 'Temporary works protect the construction area while river flow is managed through a diversion arrangement.',
        what: 'Temporary cofferdams',
        why: 'Provide a relatively dry work area',
        groups: ['site', 'investigation', 'cofferdam']
    },

    {
        title: 'Foundation Excavation and Laying of Foundation',
        desc: 'The foundation area is prepared and a reinforced concrete foundation system is placed on suitable strata.',
        what: 'Foundation raft and cutoff elements',
        why: 'Transfer structural loads and control seepage',
        groups: ['site', 'investigation', 'cofferdam', 'foundation']
    },

    {
        title: 'Construction of Piers and Abutments',
        desc: 'Concrete piers are built to divide the waterway into bays and support the gate system.',
        what: 'Piers and top deck',
        why: 'Support gates and transfer loads to foundation',
        groups: ['site', 'foundation', 'piers']
    },

    {
        title: 'Construction of Spillway / Weir Crest',
        desc: 'The crest and sill form the control section over which river water passes when gates are raised.',
        what: 'Weir crest and sill',
        why: 'Control upstream water level and flow passage',
        groups: ['site', 'foundation', 'piers', 'crest']
    },

    {
        title: 'Installation of Gates',
        desc: 'Steel gates and their hoisting arrangements are installed between the piers to regulate discharge.',
        what: 'Steel gate panels and hoists',
        why: 'Adjust the opening and regulate river flow',
        groups: ['site', 'foundation', 'piers', 'crest', 'gates']
    },

    {
        title: 'Stilling Basin and Energy Dissipators',
        desc: 'A downstream basin and baffle blocks help reduce excess flow energy and limit downstream scour.',
        what: 'Stilling basin and baffle blocks',
        why: 'Dissipate energy and protect the river bed',
        groups: ['site', 'foundation', 'piers', 'crest', 'gates', 'stilling']
    },

    {
        title: 'Under-Sluices and Fish Ladder',
        desc: 'An under-sluice section can help pass sediment-laden water; a fish passage may be provided where required.',
        what: 'Under-sluice and fish-passage concept',
        why: 'Sediment management and aquatic connectivity',
        groups: ['site', 'foundation', 'piers', 'crest', 'gates', 'stilling', 'underSluices']
    },

    {
        title: 'Guide Banks and Approach Channel',
        desc: 'Guide banks and training works help align the approaching river flow with the barrage waterway.',
        what: 'Guide banks and river training works',
        why: 'Guide flow and reduce undesirable bank erosion',
        groups: ['site', 'foundation', 'piers', 'crest', 'gates', 'stilling', 'underSluices', 'guideBanks']
    },

    {
        title: 'Completed Barrage with Water Flowing',
        desc: 'The completed conceptual barrage regulates the upstream level and passes water through its gate bays.',
        what: 'Completed barrage and flowing water',
        why: 'Water-level regulation and controlled diversion',
        groups: ['site', 'foundation', 'piers', 'crest', 'gates', 'stilling', 'underSluices', 'guideBanks', 'water']
    }

];


// ========================================
// 22. NEXT AND PREVIOUS STAGE SYSTEM
// ========================================

let currentStage = 0;

let labelsVisible = true;

let sectionOn = false;

let playing = false;

let playTimer = null;


function setStage(index) {

    currentStage = Math.max(
        0,
        Math.min(stages.length - 1, index)
    );

    const stage = stages[currentStage];

    Object.entries(groups).forEach(([key, group]) => {

        group.visible = stage.groups.includes(key);

    });


    document.getElementById('stageNumber').textContent =
        `STAGE ${String(currentStage + 1).padStart(2, '0')} / 11`;

    document.getElementById('stageTitle').textContent =
        stage.title;

    document.getElementById('stageDescription').textContent =
        stage.desc;

    document.getElementById('stageWhat').textContent =
        stage.what;

    document.getElementById('stageWhy').textContent =
        stage.why;

    document.getElementById('stageCount').textContent =
        `${currentStage + 1} of 11 stages`;

    document.getElementById('progressBar').style.width =
        `${((currentStage + 1) / 11) * 100}%`;


    document.getElementById('prevBtn').disabled =
        currentStage === 0;

    document.getElementById('nextBtn').disabled =
        currentStage === 10;


    labelSprites.forEach(sprite => {

        sprite.visible = labelsVisible && currentStage >= 4;

    });

}

setStage(0);


// Next button

document.getElementById('nextBtn').addEventListener(
    'click',
    () => setStage(currentStage + 1)
);


// Previous button

document.getElementById('prevBtn').addEventListener(
    'click',
    () => setStage(currentStage - 1)
);


// ========================================
// 23. RESET AND AUTO ADVANCE
// ========================================

function stopPlay() {

    playing = false;

    if (playTimer) clearInterval(playTimer);

    playTimer = null;

    document.getElementById('playBtn').textContent =
        '▶ Play / Auto Advance';

}


document.getElementById('resetBtn').addEventListener(
    'click',
    () => {

        stopPlay();

        setStage(0);

        controls.reset();

        camera.position.set(17, 12, 19);

        controls.target.set(0, 1.2, 0);

    }
);


document.getElementById('playBtn').addEventListener(
    'click',
    () => {

        if (playing) {

            stopPlay();

            return;

        }

        if (currentStage === 10) {

            setStage(0);

        }

        playing = true;

        document.getElementById('playBtn').textContent =
            'Ⅱ Pause Auto Advance';

        playTimer = setInterval(() => {

            if (currentStage >= 10) {

                stopPlay();

                return;

            }

            setStage(currentStage + 1);

        }, 2600);

    }
);


// ========================================
// 24. SHOW / HIDE LABELS
// ========================================

document.getElementById('labelsBtn').addEventListener(
    'click',
    () => {

        labelsVisible = !labelsVisible;

        document.getElementById('labelsBtn').textContent =
            labelsVisible ? '◉ Hide Labels' : '◉ Show Labels';

        labelSprites.forEach(sprite => {

            sprite.visible = labelsVisible && currentStage >= 4;

        });

    }
);


// ========================================
// 25. CROSS-SECTION VIEW
// ========================================

document.getElementById('sectionBtn').addEventListener(
    'click',
    () => {

        sectionOn = !sectionOn;

        groups.guideBanks.children.forEach((group) => {

            group.visible =
                !sectionOn &&
                stages[currentStage].groups.includes('guideBanks');

        });

        camera.position.set(
            sectionOn ? 0 : 17,
            sectionOn ? 7 : 12,
            sectionOn ? 22 : 19
        );

        controls.target.set(0, 1, 0);

        document.getElementById('viewStatus').textContent =
            sectionOn ? 'Cross-section / side view' : 'Perspective View';

    }
);


// ========================================
// 26. FULLSCREEN
// ========================================

document.getElementById('fullBtn').addEventListener(
    'click',
    async () => {

        const target = document.querySelector('.visual-panel');

        try {

            if (!document.fullscreenElement) {

                await target.requestFullscreen();

            } else {

                await document.exitFullscreen();

            }

        } catch (error) {

            console.warn('Fullscreen is not available:', error);

        }

    }
);


// ========================================
// 27. ENGINEERING CALCULATOR
// ========================================

// Continuity equation:
// Q = A x V
// A = Width x Depth

function calculate() {

    const width = Number(
        document.getElementById('widthInput').value
    );

    const depth = Number(
        document.getElementById('depthInput').value
    );

    const velocity = Number(
        document.getElementById('velocityInput').value
    );


    const valid = [width, depth, velocity].every(
        value => Number.isFinite(value) && value > 0
    );


    if (!valid) {

        document.getElementById('statusResult').textContent =
            'Check Inputs';

        document.getElementById('formulaNote').textContent =
            'Please enter positive numbers for width, depth and velocity.';

        return;

    }


    const area = width * depth;

    const discharge = area * velocity;


    document.getElementById('areaResult').textContent =
        `${area.toFixed(2)} m²`;

    document.getElementById('dischargeResult').textContent =
        `${discharge.toFixed(2)} m³/s`;

    document.getElementById('statusResult').textContent =
        'Calculated';


    document.getElementById('formulaNote').textContent =

        `A = ${width} × ${depth} = ${area.toFixed(2)} m² | ` +

        `Q = ${area.toFixed(2)} × ${velocity} = ${discharge.toFixed(2)} m³/s`;

}


document.getElementById('calculateBtn').addEventListener(
    'click',
    calculate
);


[
    'widthInput',
    'depthInput',
    'velocityInput'

].forEach(id => {

    document.getElementById(id).addEventListener(
        'keydown',
        event => {

            if (event.key === 'Enter') {

                calculate();

            }

        }
    );

});


// ========================================
// 28. ANIMATED WATER FLOW
// ========================================

const clock = new THREE.Clock();


function animate() {

    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();


    // Upstream water ripples

    const upstreamPositions =
        upstreamWater.geometry.attributes.position;

    for (let i = 0; i < upstreamPositions.count; i++) {

        const x = upstreamPositions.getX(i);

        const y = upstreamPositions.getY(i);

        upstreamPositions.setZ(
            i,
            0.045 *
            Math.sin(x * 1.4 + time * 2.2) *
            Math.cos(y * 1.1 + time * 1.3)
        );

    }

    upstreamPositions.needsUpdate = true;

    upstreamWater.geometry.computeVertexNormals();


    // Downstream water movement

    const downstreamPositions =
        downstreamWater.geometry.attributes.position;

    for (let i = 0; i < downstreamPositions.count; i++) {

        const x = downstreamPositions.getX(i);

        const y = downstreamPositions.getY(i);

        downstreamPositions.setZ(
            i,
            0.035 *
            Math.sin(x * 1.3 + time * 1.7) *
            Math.cos(y * 1.2 + time)
        );

    }

    downstreamPositions.needsUpdate = true;

    downstreamWater.geometry.computeVertexNormals();


    // Falling water sheets

    falls.forEach(({ mesh, base }, index) => {

        const positions = mesh.geometry.attributes.position;

        for (let i = 0; i < positions.count; i++) {

            const x = base[i * 3];

            const y = base[i * 3 + 1];

            const z = base[i * 3 + 2];

            positions.setX(
                i,
                x + 0.045 *
                Math.sin(y * 5 + time * 5 + index) *
                Math.cos(x * 2)
            );

            positions.setY(
                i,
                y + 0.025 *
                Math.sin(x * 4 + time * 6)
            );

            positions.setZ(i, z);

        }

        positions.needsUpdate = true;

        mesh.geometry.computeVertexNormals();

    });


    controls.update();

    renderer.render(scene, camera);

}

animate();


// ========================================
// 29. RESPONSIVE WINDOW SIZE
// ========================================

const resizeObserver = new ResizeObserver(() => {

    const width = container.clientWidth;

    const height = container.clientHeight;

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

});

resizeObserver.observe(container);


// ========================================
// 30. INITIALIZE PROJECT
// ========================================

document.getElementById('loading').style.display = 'none';

calculate();

console.log(
    'Sukkur Barrage 3D Educational Model Loaded Successfully!'
);
