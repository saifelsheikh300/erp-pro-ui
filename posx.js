
(()=>{
const ICONS={"arrow-down-right": "<path d=\"m7 7 10 10\" /> <path d=\"M17 7v10H7\" />", "arrow-left": "<path d=\"m12 19-7-7 7-7\" /> <path d=\"M19 12H5\" />", "arrow-right": "<path d=\"M5 12h14\" /> <path d=\"m12 5 7 7-7 7\" />", "arrow-up-down": "<path d=\"m21 16-4 4-4-4\" /> <path d=\"M17 20V4\" /> <path d=\"m3 8 4-4 4 4\" /> <path d=\"M7 4v16\" />", "arrow-up-right": "<path d=\"M7 7h10v10\" /> <path d=\"M7 17 17 7\" />", "ban": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M4.929 4.929 19.07 19.071\" />", "banknote": "<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" /> <path d=\"M6 12h.01M18 12h.01\" />", "bell": "<path d=\"M10.268 21a2 2 0 0 0 3.464 0\" /> <path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" />", "bookmark": "<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\" />", "box": "<path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\" /> <path d=\"m3.3 7 8.7 5 8.7-5\" /> <path d=\"M12 22V12\" />", "boxes": "<path d=\"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3z\" /> <path d=\"m7 16.5-4.74-2.85\" /> <path d=\"m7 16.5 5-3\" /> <path d=\"M7 16.5v5.17\" /> <path d=\"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5z\" /> <path d=\"m17 16.5-5-3\" /> <path d=\"m17 16.5 4.74-2.85\" /> <path d=\"M17 16.5v5.17\" /> <path d=\"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0z\" /> <path d=\"M12 8 7.26 5.15\" /> <path d=\"m12 8 4.74-2.85\" /> <path d=\"M12 13.5V8\" />", "briefcase": "<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\" /> <rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\" />", "building-2": "<path d=\"M10 12h4\" /> <path d=\"M10 8h4\" /> <path d=\"M14 21v-3a2 2 0 0 0-4 0v3\" /> <path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\" /> <path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\" />", "calculator": "<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\" /> <line x1=\"8\" x2=\"16\" y1=\"6\" y2=\"6\" /> <line x1=\"16\" x2=\"16\" y1=\"14\" y2=\"18\" /> <path d=\"M16 10h.01\" /> <path d=\"M12 10h.01\" /> <path d=\"M8 10h.01\" /> <path d=\"M12 14h.01\" /> <path d=\"M8 14h.01\" /> <path d=\"M12 18h.01\" /> <path d=\"M8 18h.01\" />", "calendar": "<path d=\"M8 2v3\" /> <path d=\"M16 2v3\" /> <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /> <path d=\"M3 9h18\" />", "chart-column": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"M18 17V9\" /> <path d=\"M13 17V5\" /> <path d=\"M8 17v-3\" />", "chart-line": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"m19 9-5 5-4-4-3 3\" />", "check": "<path d=\"M20 6 9 17l-5-5\" />", "chevron-down": "<path d=\"m6 9 6 6 6-6\" />", "chevron-left": "<path d=\"m15 18-6-6 6-6\" />", "chevron-right": "<path d=\"m9 18 6-6-6-6\" />", "circle-alert": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\" /> <line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\" />", "circle-check": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m16 9-5.5 5.5L8 12\" />", "circle-dollar-sign": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8\" /> <path d=\"M12 18V6\" />", "circle-x": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m15 9-6 6\" /> <path d=\"m9 9 6 6\" />", "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 6v6l4 2\" />", "database": "<ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\" /> <path d=\"M3 5v14a9 3 0 0 0 18 0V5\" /> <path d=\"M3 12a9 3 0 0 0 18 0\" />", "download": "<path d=\"M12 15V3\" /> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /> <path d=\"m7 10 5 5 5-5\" />", "ellipsis-vertical": "<circle cx=\"12\" cy=\"12\" r=\"1\" /> <circle cx=\"12\" cy=\"5\" r=\"1\" /> <circle cx=\"12\" cy=\"19\" r=\"1\" />", "eye": "<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />", "factory": "<path d=\"M12 16h.01\" /> <path d=\"M16 16h.01\" /> <path d=\"M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a.5.5 0 0 0-.769-.422l-4.462 2.844A.5.5 0 0 1 15 10.5v-2a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z\" /> <path d=\"M8 16h.01\" />", "file-chart-column": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /> <path d=\"M8 18v-1\" /> <path d=\"M12 18v-6\" /> <path d=\"M16 18v-3\" />", "file-text": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /> <path d=\"M10 9H8\" /> <path d=\"M16 13H8\" /> <path d=\"M16 17H8\" />", "folder-kanban": "<path d=\"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2\" /> <path d=\"M8 10v4\" /> <path d=\"M12 10v2\" /> <path d=\"M16 10v6\" />", "import": "<path d=\"M12 3v12\" /> <path d=\"m8 11 4 4 4-4\" /> <path d=\"M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4\" />", "inbox": "<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\" /> <path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11\" />", "landmark": "<path d=\"M10 18v-7\" /> <path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\" /> <path d=\"M14 18v-7\" /> <path d=\"M18 18v-7\" /> <path d=\"M3 22h18\" /> <path d=\"M6 18v-7\" />", "languages": "<path d=\"m5 8 6 6\" /> <path d=\"m4 14 6-6 2-3\" /> <path d=\"M2 5h12\" /> <path d=\"M7 2h1\" /> <path d=\"m22 22-5-10-5 10\" /> <path d=\"M14 18h6\" />", "layout-dashboard": "<rect width=\"7\" height=\"9\" x=\"3\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"5\" x=\"14\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"9\" x=\"14\" y=\"12\" rx=\"1\" /> <rect width=\"7\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\" />", "layout-list": "<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\" /> <path d=\"M14 4h7\" /> <path d=\"M14 9h7\" /> <path d=\"M14 15h7\" /> <path d=\"M14 20h7\" />", "life-buoy": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m4.93 4.93 4.24 4.24\" /> <path d=\"m14.83 9.17 4.24-4.24\" /> <path d=\"m14.83 14.83 4.24 4.24\" /> <path d=\"m9.17 14.83-4.24 4.24\" /> <circle cx=\"12\" cy=\"12\" r=\"4\" />", "map-pin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /> <circle cx=\"12\" cy=\"10\" r=\"3\" />", "menu": "<path d=\"M4 5h16\" /> <path d=\"M4 12h16\" /> <path d=\"M4 19h16\" />", "moon": "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />", "package": "<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\" /> <path d=\"M12 22V12\" /> <polyline points=\"3.29 7 12 12 20.71 7\" /> <path d=\"m7.5 4.27 9 5.15\" />", "panel-right-close": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /> <path d=\"M15 3v18\" /> <path d=\"m8 9 3 3-3 3\" />", "pencil": "<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /> <path d=\"m15 5 4 4\" />", "percent": "<line x1=\"19\" x2=\"5\" y1=\"5\" y2=\"19\" /> <circle cx=\"6.5\" cy=\"6.5\" r=\"2.5\" /> <circle cx=\"17.5\" cy=\"17.5\" r=\"2.5\" />", "person": "<path d=\"M12 8v6\" /> <path d=\"m15 21-.578-1.734A26.6 26.6 0 0 0 12 14a26.6 26.6 0 0 0-2.422 5.266L9 21\" /> <path d=\"M7 13s2.415-5 5-5 5 5 5 5\" /> <circle cx=\"12\" cy=\"4\" r=\"1\" fill=\"currentColor\" />", "play": "<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" />", "plug": "<path d=\"M12 22v-5\" /> <path d=\"M15 8V2\" /> <path d=\"M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z\" /> <path d=\"M9 8V2\" />", "plus": "<path d=\"M5 12h14\" /> <path d=\"M12 5v14\" />", "radio": "<path d=\"M16.247 7.761a6 6 0 0 1 0 8.478\" /> <path d=\"M19.075 4.933a10 10 0 0 1 0 14.134\" /> <path d=\"M4.925 19.067a10 10 0 0 1 0-14.134\" /> <path d=\"M7.753 16.239a6 6 0 0 1 0-8.478\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" />", "receipt": "<path d=\"M12 17V7\" /> <path d=\"M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8\" /> <path d=\"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z\" />", "rotate-ccw": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /> <path d=\"M3 3v5h5\" />", "save": "<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\" /> <path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\" /> <path d=\"M7 3v4a1 1 0 0 0 1 1h7\" />", "scroll": "<path d=\"M19 17V5a2 2 0 0 0-2-2H4\" /> <path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\" />", "search": "<path d=\"m21 21-4.34-4.34\" /> <circle cx=\"11\" cy=\"11\" r=\"8\" />", "send": "<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\" /> <path d=\"M20.7 3.3 9.34 14.66\" />", "settings": "<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />", "shield": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />", "shield-check": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /> <path d=\"m9 12 2 2 4-4\" />", "shopping-bag": "<path d=\"M16 10a4 4 0 0 1-8 0\" /> <path d=\"M3.103 6.034h17.794\" /> <path d=\"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z\" />", "shopping-cart": "<path d=\"m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18\" /> <path d=\"M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25\" /> <circle cx=\"18\" cy=\"20\" r=\"2\" /> <circle cx=\"8\" cy=\"20\" r=\"2\" />", "sliders-horizontal": "<path d=\"M10 5H3\" /> <path d=\"M12 19H3\" /> <path d=\"M14 3v4\" /> <path d=\"M16 17v4\" /> <path d=\"M21 12h-9\" /> <path d=\"M21 19h-5\" /> <path d=\"M21 5h-7\" /> <path d=\"M8 10v4\" /> <path d=\"M8 12H3\" />", "sparkles": "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" /> <path d=\"M20 2v4\" /> <path d=\"M22 4h-4\" /> <circle cx=\"4\" cy=\"20\" r=\"2\" />", "store": "<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\" /> <path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\" /> <path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\" />", "table": "<path d=\"M12 3v18\" /> <rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /> <path d=\"M3 9h18\" /> <path d=\"M3 15h18\" />", "target": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <circle cx=\"12\" cy=\"12\" r=\"6\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" />", "trash-2": "<path d=\"M10 11v6\" /> <path d=\"M14 11v6\" /> <path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\" /> <path d=\"M3 6h18\" /> <path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\" />", "trending-down": "<path d=\"M16 17h6v-6\" /> <path d=\"m22 17-8.5-8.5-5 5L2 7\" />", "truck": "<path d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\" /> <path d=\"M15 18H9\" /> <path d=\"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14\" /> <circle cx=\"17\" cy=\"18\" r=\"2\" /> <circle cx=\"7\" cy=\"18\" r=\"2\" />", "upload": "<path d=\"M12 3v12\" /> <path d=\"m17 8-5-5-5 5\" /> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />", "user": "<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\" /> <circle cx=\"12\" cy=\"7\" r=\"4\" />", "user-check": "<path d=\"m16 11 2 2 4-4\" /> <path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" />", "user-cog": "<path d=\"M10 15H6a4 4 0 0 0-4 4v2\" /> <path d=\"m14.305 16.53.923-.382\" /> <path d=\"m15.228 13.852-.923-.383\" /> <path d=\"m16.852 12.228-.383-.923\" /> <path d=\"m16.852 17.772-.383.924\" /> <path d=\"m19.148 12.228.383-.923\" /> <path d=\"m19.53 18.696-.382-.924\" /> <path d=\"m20.772 13.852.924-.383\" /> <path d=\"m20.772 16.148.924.383\" /> <circle cx=\"18\" cy=\"15\" r=\"3\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" />", "users": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" />", "x": "<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />", "zap": "<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\" />"};

const U=(typeof DATA!=='undefined'&&DATA.user)||{};
const CONFIG={company:U.company||'اسم الشركة',profile:'نقطة بيع تجريبية - القاهرة',cashier:U.name||'أحمد',taxRate:0 /* مثال: 0.14 */,lowStock:10};

/* ===== بيانات وهمية ===== */
const DB={
 products:[
  ['ITM-001','زيت طعام 5 لتر',185,344,'مواد غذائية'],['ITM-002','أرز مصري 10 كجم',240,147,'مواد غذائية'],['ITM-003','سكر أبيض 5 كجم',95,198,'مواد غذائية'],['ITM-004','شاي فاخر 500 جم',120,120,'مشروبات'],['ITM-005','مياه معدنية كرتونة',60,455,'مشروبات'],
  ['ITM-006','منظف أرضيات 4 لتر',85,200,'منظفات'],['ITM-007','ورق طباعة A4',150,149,'مكتبية'],['ITM-008','حبر طابعة ليزر',450,40,'مكتبية'],['ITM-009','كرسي مكتب',1800,15,'أثاث'],['ITM-010','مكتب خشبي',3200,8,'أثاث'],
  ['ITM-011','خدمة تركيب وصيانة',500,null,'خدمات'],['ITM-012','كابل شبكة 3 متر',45,120,'مكتبية'],['ITM-013','تيشيرت قطن',350,0,'ملابس'],['ITM-014','صنف تجريبي',150,10,'مكتبية']
 ].map(([id,name,price,stock,cat])=>({id,name,price,stock,cat})),
 customers:[{name:'عميل نقدي',phone:''},{name:'شركة النور للتجارة (تجريبي)',phone:''},{name:'شركة النيل للكيماويات (تجريبي)',phone:''},{name:'عميل تجريبي 1',phone:'01000000001'},{name:'عميل تجريبي 2',phone:''}],
 invoices:[{no:'INV-2026-00032',customer:'شركة النور للتجارة (تجريبي)',date:new Date(),total:1245,paid:[['نقدي',1245]],items:[{id:'ITM-001',name:'زيت طعام 5 لتر',price:185,qty:2,disc:0},{id:'ITM-006',name:'منظف أرضيات 4 لتر',price:85,qty:5,disc:0},{id:'ITM-008',name:'حبر طابعة ليزر',price:450,qty:1,disc:0}]}],
 held:[],seq:33,opening:{Cash:500},openedAt:new Date()
};

/* ===== نقاط الربط: استبدلها بنداءات السيرفر (كلها async) ===== */
const API={
 async getProducts(){return DB.products},
 async getCustomers(){return DB.customers},
 async addCustomer(c){DB.customers.push(c);return c},
 async createInvoice(d){const inv={...d,no:'INV-2026-'+String(DB.seq++).padStart(5,'0'),date:new Date()};
  inv.items.forEach(l=>{const p=DB.products.find(x=>x.id===l.id);if(p&&p.stock!=null)p.stock-=l.qty});DB.invoices.unshift(inv);return inv},
 async getReturnable(){return DB.invoices.filter(i=>i.total>0&&i.items.some(l=>l.qty-(l.returned||0)>0))},
 async createReturn(d){const src=DB.invoices.find(i=>i.no===d.against);
  d.items.forEach(l=>{const o=src.items[l.line];o.returned=(o.returned||0)+l.qty;const p=DB.products.find(x=>x.id===l.id);if(p&&p.stock!=null)p.stock+=l.qty});
  const r={...d,no:'RET-2026-'+String(DB.seq++).padStart(5,'0'),date:new Date(),total:-d.total,paid:d.paid.map(([m,a])=>[m,-a])};DB.invoices.unshift(r);return r},
 async holdOrder(o){DB.held.push(o)},
 async resumeOrder(i){return DB.held.splice(i,1)[0]},
 async unlock(password){return password.length>0},
 async getShiftSummary(){const sum={'نقدي':DB.opening.Cash,'بطاقة':0,'تحويل':0};
  DB.invoices.filter(i=>i.session).forEach(i=>i.paid.forEach(([m,a])=>sum[m]+=a));
  return Object.entries(sum).map(([method,expected])=>({method,opening:method==='نقدي'?DB.opening.Cash:0,expected}))},
 async closeShift(rows){return true}
};

function posxMount(host){
  if(!host||host.shadowRoot)return;
  const R=host.attachShadow({mode:'open'});
  R.appendChild(document.getElementById('posx-tpl').content.cloneNode(true));
/* ===== أدوات ===== */
const $=s=>R.querySelector(s);
const icon=(n,s=15)=>`<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]||''}</svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const r2=n=>Math.round((n+Number.EPSILON)*100)/100;
const money=n=>`<bdi>${(r2(n)||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})} ج.م.</bdi>`;
const when=d=>d.toLocaleString('ar-EG-u-nu-latn',{dateStyle:'short',timeStyle:'short'});
function toast(msg,err){const t=document.createElement('div');t.className='toast'+(err?' err':'');t.innerHTML=icon(err?'circle-alert':'circle-check',18)+`<span>${esc(msg)}</span>`;$('#toasts').append(t);setTimeout(()=>t.remove(),2600)}

const setCrumb=t=>{const h=document.querySelector('header h1');if(h)h.innerHTML='<span class="crumb" data-crumb="pos-screen">نقاط البيع</span> <span class="mut">‹</span> <span>'+t+'</span>'};
/* ===== الحالة ===== */
let products=[],customers=[],CART=[],CUST=null,CAT='الكل',RET=null,busy=false,NEW=null;
const lineGross=l=>l.price*l.qty;
const lineDisc=l=>l.dtype==='amt'?Math.min(l.disc,lineGross(l)):lineGross(l)*Math.min(l.disc,100)/100;
const lineTotal=l=>r2(lineGross(l)-lineDisc(l));
const discText=l=>l.dtype==='amt'?r2(Math.min(l.disc,lineGross(l)))+' ج.م.':l.disc+'%';
function totals(){const lines=r2(CART.reduce((s,l)=>s+lineTotal(l),0)),tax=r2(lines*CONFIG.taxRate);return{sub:r2(CART.reduce((s,l)=>s+l.price*l.qty,0)),lines,tax,total:r2(lines+tax)}}
const inCart=id=>CART.filter(l=>l.id===id).reduce((s,l)=>s+l.qty,0);

function drawProducts(anim){
 $('#grid').classList.toggle('enter',!!anim);
 const q=$('#q').value.trim().toLowerCase();
 $('#cats').innerHTML='<h5>التصنيفات</h5>'+['الكل',...new Set(products.map(p=>p.cat))].map(c=>`<button class="${c===CAT?'on':''}" data-cat="${c}">${c}</button>`).join('');
 const list=products.filter(p=>(CAT==='الكل'||p.cat===CAT)&&(!q||(p.name+' '+p.id).toLowerCase().includes(q)));
 $('#grid').innerHTML=list.map((p,i)=>{const left=p.stock==null?null:p.stock-(RET?0:inCart(p.id)),out=left!=null&&left<=0;
  return `<button style="--i:${Math.min(i,14)}" class="pc ${!RET&&inCart(p.id)?'on':''}" data-add="${p.id}" ${out||RET?'disabled':''}>${left==null?'':`<span class="sk ${out?'out':left<=CONFIG.lowStock?'low':''}">${out?'نفد':left}</span>`}<span class="pic">${icon('package',19)}</span><span class="nm">${esc(p.name)}</span><b>${money(p.price)}</b></button>`}).join('')||'<div class="empty">لا توجد أصناف مطابقة</div>';
}
function drawCart(opts){
 const o=opts||{};
 const t=totals(),sign=RET?-1:1,units=CART.reduce((s,l)=>s+l.qty,0);
 $('#ctitle').textContent=RET?'مرتجع':'السلة';
 $('#retbox').innerHTML=RET?`<div class="ret">${icon('rotate-ccw')}<span>إرجاع <bdi><b>${RET.no}</b></bdi> — ${esc(RET.customer)}</span><button class="x" id="retCancel" aria-label="إلغاء المرتجع">${icon('x',13)}</button></div>`:'';
 $('#lines').innerHTML=CART.length?CART.map((l,i)=>`<div class="li ${l.id===NEW?'new':''}"><div><span class="n">${esc(l.name)}</span><b>${money(sign*lineTotal(l))}</b><button class="x" data-rm="${i}" aria-label="حذف">${icon('x',13)}</button></div>
  <div><span class="u">${money(l.price)}</span><button class="q" data-q="${i}|-1" aria-label="أقل">−</button><input class="qv" data-qty="${i}" value="${l.qty}" inputmode="numeric" aria-label="الكمية"><button class="q" data-q="${i}|1" aria-label="أكثر">+</button>
  ${RET?'<span class="u" style="margin-inline-start:auto">السعر بعد الخصم</span>':`<span class="disc"><input data-disc="${i}" value="${l.disc}" inputmode="decimal" aria-label="خصم الصنف"><select data-dt="${i}" aria-label="نوع الخصم"><option value="pct">%</option><option value="amt" ${l.dtype==='amt'?'selected':''}>ج.م</option></select></span>`}</div></div>`).join(''):'<div class="empty">أضف أصنافاً لبدء البيع</div>';
 const h=$('#held');h.hidden=!DB.held.length;h.textContent='⏸ '+DB.held.length;
 const rec=$('#recent');rec.innerHTML=`<summary>${icon('clock',13)}الطلبات المعلقة والأخيرة (${DB.held.length+DB.invoices.length})${icon('chevron-down',13)}</summary>`+
  DB.held.map((o,i)=>`<div class="ro"><span>معلق: ${esc(o.cust?.name||'بدون عميل')} · ${money(o.total)}</span><a data-resume="${i}" tabindex="0">استئناف</a></div>`).join('')+
  DB.invoices.slice(0,5).map(v=>`<div class="ro"><bdi>${v.no}</bdi><span>${money(v.total)}</span><a data-view="${v.no}" tabindex="0">عرض</a></div>`).join('');
 $('#tot').innerHTML=`<div class="m"><span>المجموع الفرعي</span><span>${money(sign*t.sub)}</span></div>${t.sub>t.lines?`<div style="color:var(--green)"><span>خصومات الأصناف</span><span>${money(-sign*(t.sub-t.lines))}</span></div>`:''}<div class="m"><span>الضريبة</span><span>${CONFIG.taxRate?money(sign*t.tax):'— لم يتم تعيين قالب ضريبة'}</span></div><div class="g"><span>المجموع الإجمالي</span><span>${money(sign*t.total)}</span></div>`;
 const none=!units;
 $('#acts').innerHTML=RET?`<button class="b w grow" id="pay" ${none?'disabled':''}>${icon('rotate-ccw')}تنفيذ الاسترجاع</button>`:`<button class="b" id="hold" ${none?'disabled':''}>⏸ تعليق</button><button class="b p grow" id="pay" ${none?'disabled':''}>${icon('banknote')}ادفع الآن</button>`;
 $('#fab').innerHTML=`${icon('shopping-cart')} ${RET?'المرتجع':'السلة'} (${units}) · ${money(sign*t.total)}`;
 NEW=null;
 if(!o.keepGrid)drawProducts();
}
/* v1616: تحديث رخيص — بيلمس السطر اللي اتغير والإجماليات بس، مش السلة كلها ولا شبكة الأصناف */
function refreshNumbers(){
 const t=totals(),sign=RET?-1:1,units=CART.reduce((s,l)=>s+l.qty,0);
 const lines=$('#lines');
 if(lines&&lines.children.length===CART.length){
  CART.forEach((l,i)=>{
   const row=lines.children[i]; if(!row)return;
   const amt=row.querySelector('b'); if(amt)amt.textContent=money(sign*lineTotal(l));
   const q=row.querySelector('input.qv'); if(q&&String(q.value)!==String(l.qty))q.value=l.qty;
  });
 }else{ drawCart(); return; }
 const tot=$('#tot');
 if(tot){
  const vals=tot.querySelectorAll('.m span:last-child, .g span:last-child');
  const subEl=tot.querySelector('.m span:last-child');
  if(subEl)subEl.textContent=money(sign*t.sub);
  const g=tot.querySelector('.g span:last-child'); if(g)g.textContent=money(sign*t.total);
  const taxRows=tot.querySelectorAll('.m');
  const taxRow=taxRows[taxRows.length-1];
  if(taxRow){const v=taxRow.querySelector('span:last-child'); if(v)v.textContent=CONFIG.taxRate?money(sign*t.tax):'— لم يتم تعيين قالب ضريبة';}
 }
 const fab=$('#fab'); if(fab)fab.innerHTML=`${icon('shopping-cart')} ${RET?'المرتجع':'السلة'} (${units}) · ${money(sign*t.total)}`;
 const pay=$('#pay'), hold=$('#hold'); const none=!units;
 if(pay)pay.disabled=none; if(hold)hold.disabled=none;
}
function setQty(i,n){
 const l=CART[i];n=Math.floor(Number(n)||0);
 if(RET){if(n>l.max){toast('يتجاوز الكمية القابلة للإرجاع',1);n=l.max}n=Math.max(0,n)}
 else{const p=products.find(x=>x.id===l.id);n=Math.max(1,n);if(p.stock!=null&&n>p.stock){toast('الكمية أكبر من المتاح بالمخزون',1);n=p.stock}}
 l.qty=n;drawCart({keepGrid:true});
}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const bump=(el,s)=>{if(el&&!calm())el.animate([{transform:'scale(1)'},{transform:`scale(${s})`},{transform:'scale(1)'}],{duration:280,easing:'ease-out'})};
function add(id){
 if(RET)return;const p=products.find(x=>x.id===id),l=CART.find(x=>x.id===id);
 if(p.stock!=null&&inCart(id)>=p.stock)return toast('الصنف غير متاح بالمخزون',1);
 if(l){ l.qty++; }
 else { CART.push({id:p.id,name:p.name,price:p.price,qty:1,disc:0,dtype:'pct'});NEW=p.id; }
 drawCart({keepGrid:true});   /* v1617: السلة تتحدث فوراً في نفس الفريم، شبكة الأصناف ما بتتعادش على كل لمسة */
 const card=$(`[data-add="${id}"]`); if(card&&!RET)card.classList.add('on');
}
function reset(){CART=[];CUST=null;RET=null;$('#cust').value='';$('#pos').classList.remove('open');drawCart()}

/* ===== العميل ===== */
function drawDrop(){
 const q=$('#cust').value.trim(),list=customers.filter(c=>!q||(CUST&&q===CUST.name)||c.name.includes(q)||c.phone.includes(q));
 $('#drop').innerHTML=list.map(c=>`<button data-cust="${customers.indexOf(c)}">${esc(c.name)}<small><bdi>${esc(c.phone)||'لا يوجد رقم هاتف'}</bdi></small></button>`).join('')+'<button class="new" data-newcust>+ إنشاء عميل جديد</button>';
 $('#drop').hidden=false;
}

/* ===== النوافذ ===== */
function modal(title,body,foot=''){
 $('#modal').innerHTML=`<div class="over"><div class="modal" role="dialog" aria-modal="true" aria-label="${title}"><div class="mh"><h3>${title}</h3><button class="x" data-close aria-label="إغلاق">${icon('x')}</button></div><div class="mb">${body}</div>${foot?`<div class="mf">${foot}</div>`:''}</div></div>`;
}
const closeModal=()=>{if(!busy)$('#modal').innerHTML=''};
function newCustomer(){
 modal('عميل جديد',`<input class="ctl" id="ncName" placeholder="اسم العميل" value="${esc($('#cust').value)}"><input class="ctl" id="ncPhone" placeholder="رقم الموبايل (اختياري)" inputmode="tel">`,'<button class="b p" id="ncSave">حفظ</button><button class="b" data-close>إلغاء</button>');
 $('#ncName').focus();
 $('#ncSave').onclick=async()=>{const name=$('#ncName').value.trim();if(!name)return toast('اكتب اسم العميل',1);CUST=await API.addCustomer({name,phone:$('#ncPhone').value.trim()});$('#cust').value=CUST.name;closeModal();toast('تم إضافة العميل')};
}

/* ===== الدفع / الاسترجاع ===== */
let PAY;
function openPay(){
 const base=totals().total;
 PAY={disc:0,type:'pct',rows:[{m:'نقدي',v:String(base)}],active:0,fresh:true};
 modal(RET?'استرجاع':'الدفع',`
 ${RET?'':`<label class="kv"><span>رقم الموبايل (اختياري)</span></label><input class="ctl" id="phone" inputmode="tel" placeholder="10xxxxxxxx +20" value="${esc(CUST?.phone||'')}">`}
 <div class="sum ${RET?'w':''}"><span>${RET?'المبلغ المسترجع':'المجموع الإجمالي'}</span><b>${money(base)}</b></div>
 ${RET?'':`<div class="kv" style="align-items:center"><span>خصم الفاتورة</span><span style="display:flex;gap:6px"><select class="ctl" id="dtype" style="width:120px"><option value="pct">نسبة مئوية</option><option value="amt">مبلغ</option></select><input class="ctl" id="dval" style="width:90px" value="0" inputmode="decimal" aria-label="قيمة الخصم"></span></div><div class="kv" id="after" hidden></div>`}
 <div id="rows" style="display:grid;gap:8px"></div><button class="link" id="addRow">+ إضافة طريقة دفع</button>
 <div class="keys">${['7','8','9','4','5','6','1','2','3','0','.','⌫'].map(k=>`<button data-key="${k}">${k}</button>`).join('')}</div><div id="paid"></div>`,
 `<button class="b ${RET?'w':'p'}" id="confirm">${RET?'تأكيد الاسترجاع':'إتمام الدفع'}</button><button class="b" data-close>إلغاء</button>`);
 drawRows();
}
function due(){const t=totals().total,d=PAY.type==='pct'?t*Math.min(100,PAY.disc)/100:Math.min(t,PAY.disc);return r2(t-d)}
const paidSum=()=>r2(PAY.rows.reduce((s,r)=>s+(Number(r.v)||0),0));
function drawRows(){
 $('#rows').innerHTML=PAY.rows.map((r,i)=>`<div class="pr"><select data-method="${i}" aria-label="طريقة الدفع">${['نقدي','بطاقة','تحويل'].map(m=>`<option ${m===r.m?'selected':''}>${m}</option>`).join('')}</select><input class="ctl ${i===PAY.active?'act':''}" data-amt="${i}" value="${r.v}" inputmode="decimal" aria-label="المبلغ"><button class="link" data-full="${i}">المبلغ كاملاً</button>${PAY.rows.length>1?`<button class="x" data-delrow="${i}" aria-label="حذف">${icon('x',12)}</button>`:'<span></span>'}</div>`).join('');
 drawPaid();
}
function drawPaid(){
 const d=due(),diff=r2(paidSum()-d),a=$('#after');
 if(a){a.hidden=!PAY.disc;a.innerHTML=`<span>الإجمالي بعد الخصم</span><b>${money(d)}</b>`}
 $('#paid').innerHTML=`<div class="kv ${diff<0?'bad':'ok'}"><span>المبلغ المدفوع</span><b>${money(paidSum())}</b></div>${diff?`<div class="kv ${diff<0?'bad':'ok'}"><span>${diff<0?'المتبقي':'الباقي للعميل'}</span><b>${money(Math.abs(diff))}</b></div>`:''}`;
}
const fillFull=i=>{PAY.rows[i].v=String(Math.max(0,r2(due()-paidSum()+(Number(PAY.rows[i].v)||0))));drawRows()};
async function confirmPay(){
 if(busy)return;
 const d=due(),sum=paidSum(),change=r2(sum-d),cash=r2(PAY.rows.filter(r=>r.m==='نقدي').reduce((s,r)=>s+(Number(r.v)||0),0));
 if(change<0)return toast('المبلغ المدفوع أقل من المطلوب',1);
 if(change>cash||(RET&&change))return toast(RET?'المبلغ المسترد يجب أن يساوي قيمة المرتجع':'الزيادة مسموحة في النقدي فقط',1);
 let left=change;const paid=PAY.rows.map(r=>{let a=Number(r.v)||0;if(r.m==='نقدي'&&left){const c=Math.min(a,left);a=r2(a-c);left=r2(left-c)}return[r.m,a]}).filter(x=>x[1]);
 busy=true;const btn=$('#confirm');btn.disabled=true;btn.textContent='جاري الحفظ...';
 try{
  const t=totals(),items=CART.filter(l=>l.qty>0).map(l=>({...l}));   // الأصناف بكمية صفر لا تُرسل
  const data={customer:RET?RET.customer:(CUST?.name||'عميل نقدي'),phone:$('#phone')?.value||'',items,sub:t.sub,discount:r2(t.sub+t.tax-d),tax:t.tax,total:d,paid,change,session:true};
  const inv=RET?await API.createReturn({...data,against:RET.no}):await API.createInvoice(data);
  busy=false;reset();receipt(inv);
 }catch(e){busy=false;btn.disabled=false;btn.textContent='إعادة المحاولة';toast('تعذر الحفظ، حاول مرة أخرى',1)}
}
function barcode(s){let x=0,h='';for(const c of s+s){const n=c.charCodeAt(0);for(const w of[1+n%3,1+(n>>2)%2]){h+=`<rect x="${x}" width="${w}" height="40"/>`;x+=w+1+n%2}}return `<svg class="bars" viewBox="0 0 ${x} 40" preserveAspectRatio="none" width="86%">${h}</svg>`}
function receipt(v){
 const ret=v.total<0,sg=ret?-1:1,n=v.items.reduce((s,l)=>s+l.qty,0);
 modal(ret?'تم الاسترجاع':'تمت العملية',`<div class="rc"><h3>${CONFIG.company}</h3><b>${ret?'إيصال مرتجع':'إيصال المبيعات'}</b><div style="color:var(--mut);line-height:1.8">رقم الإيصال: <bdi>${v.no}</bdi><br>${when(v.date)}<br>العميل: ${esc(v.customer)}</div>
 <table><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>المبلغ</th></tr>${v.items.map(l=>`<tr><td>${esc(l.name)}${l.disc?` <small>(خصم ${discText(l)})</small>`:''}</td><td>${l.qty}</td><td>${money(l.price)}</td><td>${money(sg*lineTotal(l))}</td></tr>`).join('')}</table>
 <b>${n} قطعة</b><div class="kv"><span>المجموع الفرعي</span><span>${money(sg*(v.sub??Math.abs(v.total)))}</span></div>${v.discount?`<div class="kv"><span>الخصم</span><span>${money(v.discount)}</span></div>`:''}${v.tax?`<div class="kv"><span>الضريبة</span><span>${money(sg*v.tax)}</span></div>`:''}<div class="kv" style="font-size:15px"><b>المجموع الإجمالي</b><b>${money(v.total)}</b></div>
 ${v.paid.map(([m,a])=>`<div class="kv"><span>${m}</span><span>${money(a)}</span></div>`).join('')}${v.change?`<div class="kv"><span>الباقي للعميل</span><span>${money(v.change)}</span></div>`:''}<p style="color:var(--mut);margin-top:10px">شكراً لتسوقكم معنا!</p>${barcode(v.no)}<div><bdi>${v.no}</bdi></div></div>`,
 `<button class="b p" data-print>${icon('receipt')}طباعة الفاتورة</button><button class="b" data-print>طباعة الإيصال</button><button class="b" data-close>+ بيع جديد</button>`);
}

/* ===== المرتجع ===== */
async function openReturn(){
 const list=await API.getReturnable();
 modal('اختر فاتورة للإرجاع',`<input class="ctl" id="invq" placeholder="رقم الفاتورة أو العميل..."><div id="invs" style="display:grid;gap:8px"></div>`,'<button class="b" data-close>إلغاء</button>');
 const draw=()=>{const q=$('#invq').value.trim().toLowerCase();$('#invs').innerHTML=list.filter(v=>!q||(v.no+v.customer).toLowerCase().includes(q)).map(v=>`<button class="inv" data-pick="${v.no}"><span><bdi><b>${v.no}</b></bdi><small>${esc(v.customer)}</small></span><b>${money(v.total)}</b></button>`).join('')||'<div class="empty">لا توجد فواتير</div>'};
 $('#invq').oninput=draw;draw();
 $('#invs').onclick=e=>{const b=e.target.closest('[data-pick]');if(!b)return;const v=list.find(x=>x.no===b.dataset.pick);
  const factor=v.items.reduce((s,l)=>s+lineTotal(l),0),ratio=factor?(v.total-(v.tax||0))/factor:1;  // توزيع خصم الفاتورة على الأصناف
  RET=v;CART=v.items.map((l,line)=>{const max=l.qty-(l.returned||0);return{id:l.id,name:l.name,price:lineTotal(l)/l.qty*ratio,disc:0,line,qty:max,max}}).filter(l=>l.max>0);
  CUST=null;$('#cust').value=v.customer;closeModal();drawCart();toast('تم تحميل المرتجع، عدّل الكميات ثم أكد الاسترجاع')};
}

/* ===== قفل الشاشة ===== */
function lock(){
 closeModal();R.querySelector('.app').inert=true;
 const d=document.createElement('div');d.className='lock';
 d.innerHTML=`<form>${icon('shield',34)}<b>شاشة البيع مقفلة للاستراحة</b><span>${CONFIG.cashier}</span><span style="color:var(--mut)">أدخل كلمة مرور تسجيل الدخول لاستئناف ورديتك.</span><input class="ctl" type="password" placeholder="كلمة المرور" aria-label="كلمة المرور"><button class="b p">استئناف البيع</button></form>`;
 R.append(d);d.querySelector('input').focus();
 d.querySelector('form').onsubmit=async e=>{e.preventDefault();if(await API.unlock(d.querySelector('input').value)){d.remove();R.querySelector('.app').inert=false}else toast('كلمة المرور غير صحيحة',1)};
}

/* ===== إغلاق الوردية ===== */
function showPos(){$('#close').hidden=true;$('#pos').hidden=false;$('#bar').hidden=false;setCrumb('شاشة البيع')}
async function closeShift(){
 if(CART.length||DB.held.length)return toast('أنهِ السلة والطلبات المعلقة قبل إغلاق الوردية',1);
 const rows=await API.getShiftSummary();
 $('#pos').hidden=true;$('#bar').hidden=true;$('#close').hidden=false;setCrumb('إغلاق الوردية');
 const f=(l,v)=>`<label>${l}<input class="ctl" readonly value="${v}"></label>`;
 $('#close').innerHTML=`<div style="display:flex;gap:9px;align-items:center;margin-bottom:14px"><button class="b sq" id="backPos" aria-label="رجوع">${icon('arrow-right')}</button><h2 style="margin-inline-end:auto">قيد إقفال نقطة بيع جديد</h2><button class="b p" id="saveClose">${icon('save')}حفظ</button></div>
 <div class="card"><h4>عام</h4><div class="f3">${f('قيد الافتتاح','POS-OPE-2026-00002')}${f('ملف نقطة البيع',CONFIG.profile)}${f('أمين الصندوق',CONFIG.cashier)}${f('بداية الفترة',when(DB.openedAt))}${f('نهاية الفترة',when(new Date()))}${f('عدد الفواتير',DB.invoices.filter(i=>i.session).length)}</div></div>
 <div class="card"><h4>تسوية المدفوعات</h4><div class="tw"><table><tr><th>طريقة الدفع</th><th>المبلغ الافتتاحي</th><th>المتوقع</th><th>الإغلاق (الفعلي)</th><th>الفرق</th></tr>${rows.map((r,i)=>`<tr><td>${r.method}</td><td>${money(r.opening)}</td><td>${money(r.expected)}</td><td><input class="ctl" data-count="${i}" data-exp="${r.expected}" data-m="${r.method}" inputmode="decimal" style="width:130px" aria-label="الإغلاق ${r.method}"></td><td data-diff="${i}">—</td></tr>`).join('')}</table></div></div>`;
 $('#backPos').onclick=showPos;
 $('#saveClose').onclick=async()=>{const inputs=[...R.querySelectorAll('[data-count]')];
  if(inputs.some(x=>x.value===''||isNaN(x.value)))return toast('أدخل مبلغ الإغلاق لكل طريقة دفع',1);
  await API.closeShift(inputs.map(x=>({method:x.dataset.m,counted:+x.value,expected:+x.dataset.exp})));$('#saveClose').disabled=true;inputs.forEach(x=>x.readOnly=true);toast('تم إغلاق الوردية')};
}

/* ===== الأحداث ===== */
R.addEventListener('click',async e=>{
 const c=s=>e.target.closest(s);let x;
 if(!c('.combo')&&!c('#newCust'))$('#drop').hidden=true;
 if(x=c('[data-add]'))add(x.dataset.add);
 else if(x=c('[data-cat]')){CAT=x.dataset.cat;drawProducts(true)}
 else if(x=c('[data-rm]')){CART.splice(+x.dataset.rm,1);drawCart()}
 else if(x=c('[data-q]')){const[i,d]=x.dataset.q.split('|').map(Number);setQty(i,CART[i].qty+d)}
 else if(x=c('[data-cust]')){CUST=customers[+x.dataset.cust];$('#cust').value=CUST.name;$('#drop').hidden=true}
 else if(c('[data-newcust]')||c('#newCust')){$('#drop').hidden=true;newCustomer()}
 else if(c('#retCancel'))reset();
 else if(c('#hold'))await hold();
 else if(c('#pay'))openPay();
 else if(c('[data-resume]')){if(CART.length)return toast('علّق السلة الحالية أو أنهها أولاً',1);const o=await API.resumeOrder(+c('[data-resume]').dataset.resume);CART=o.cart;CUST=o.cust;$('#cust').value=o.cust?.name||'';drawCart();toast('تم استئناف الطلب')}
 else if(x=c('[data-view]'))receipt(DB.invoices.find(v=>v.no===x.dataset.view));
 else if(c('#held')){$('#recent').open=!$('#recent').open}
 else if(c('[data-close]'))closeModal();
 else if(c('[data-print]'))printReceipt();
 else if(x=c('[data-key]')){const r=PAY.rows[PAY.active],k=x.dataset.key;let v=PAY.fresh?'':r.v;
   if(k==='⌫')v=r.v.slice(0,-1);else if(!(k==='.'&&v.includes('.')))v+=k;r.v=v;PAY.fresh=false;drawRows()}
 else if(x=c('[data-full]'))fillFull(+x.dataset.full);
 else if(c('#addRow')){if(PAY.rows.length<3){const rest=Math.max(0,r2(due()-paidSum()));PAY.rows.push({m:['نقدي','بطاقة','تحويل'].find(m=>!PAY.rows.some(r=>r.m===m)),v:String(rest)});PAY.active=PAY.rows.length-1;PAY.fresh=true;drawRows()}}
 else if(x=c('[data-delrow]')){PAY.rows.splice(+x.dataset.delrow,1);PAY.active=0;drawRows()}
 else if(c('#confirm'))await confirmPay();
 else if(c('#retBtn')){if(CART.length)return toast('علّق السلة الحالية أو أنهها أولاً',1);await openReturn()}
 else if(c('#lockBtn'))lock();
 else if(c('#closeBtn'))await closeShift();
 else if(c('#fab'))$('#pos').classList.add('open');
 else if(c('#mclose'))$('#pos').classList.remove('open');
 else if(c('#backBtn'))window.openRoute('pos-opening');
});
async function hold(){if(!CART.length||RET)return;await API.holdOrder({cart:CART,cust:CUST,total:totals().total});reset();toast('تم تعليق الطلب بنجاح')}
R.addEventListener('change',e=>{const d=e.target.dataset;
 if(d.qty!=null)setQty(+d.qty,e.target.value);
 if(d.disc!=null){const l=CART[+d.disc];l.disc=Math.min(l.dtype==='amt'?lineGross(l):100,Math.max(0,+e.target.value||0));drawCart()}
 if(d.dt!=null){const l=CART[+d.dt];l.dtype=e.target.value;l.disc=0;drawCart()}
 if(d.method!=null)PAY.rows[+d.method].m=e.target.value;
 if(e.target.id==='dtype'){PAY.type=e.target.value;syncFull()}
});
function syncFull(){if(PAY.rows.length===1){PAY.rows[0].v=String(due());PAY.fresh=true;drawRows()}else drawPaid()}
R.addEventListener('input',e=>{const t=e.target,d=t.dataset;
 if(t.id==='q')drawProducts();
 if(t.id==='cust'){CUST=null;drawDrop()}
 if(t.id==='dval'){PAY.disc=Math.max(0,+t.value||0);syncFull()}
 if(d.amt!=null){PAY.rows[+d.amt].v=t.value;PAY.fresh=false;drawPaid()}
 if(d.count!=null){const out=$(`[data-diff="${d.count}"]`),diff=r2(t.value-d.exp);out.innerHTML=t.value===''?'—':money(diff);out.style.color=diff<0?'var(--red)':'var(--green)'}
});
R.addEventListener('focusin',e=>{if(e.target.id==='cust'){e.target.select();drawDrop()}
 const d=e.target.dataset;if(d.amt!=null){PAY.active=+d.amt;PAY.fresh=true;R.querySelectorAll('[data-amt]').forEach(x=>x.classList.toggle('act',x===e.target))}});
const onKey=e=>{if(!host.isConnected){document.removeEventListener('keydown',onKey);return}const T=e.composedPath()[0]||T;
 if($('.lock'))return;
 if(e.key==='Escape'){closeModal();$('#drop').hidden=true}
 if($('#modal').innerHTML||$('#pos').hidden)return;
 if(e.key==='F2'){e.preventDefault();$('#q').focus()}
 if(e.key==='F4'){e.preventDefault();hold()}
 if(e.key==='F9'){e.preventDefault();if(CART.some(l=>l.qty))openPay()}
 if(e.key==='Enter'&&T.id==='q'){const q=T.value.trim().toLowerCase(),p=products.find(p=>p.id.toLowerCase()===q);if(p){add(p.id);T.value='';drawProducts()}}
 if(e.key==='Enter'&&T.matches('a[tabindex]'))T.click();
};document.addEventListener('keydown',onKey);

/* ===== إخفاء التصنيفات وعرض السلة ===== */
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
function showCats(on){$('.body').classList.toggle('nocats',!on);$('#catBtn').classList.toggle('on',on);$('#catBtn').setAttribute('aria-pressed',on);store.set('pos.cats',on?1:0)}
$('#catBtn').onclick=()=>showCats($('.body').classList.contains('nocats'));
const split=$('#split'),posEl=$('#pos');
function setCart(w){w=Math.round(Math.max(270,Math.min(w,posEl.clientWidth*.55)));posEl.style.setProperty('--cartw',w+'px');store.set('pos.cartw',w)}
split.onpointerdown=e=>{e.preventDefault();split.setPointerCapture(e.pointerId);split.classList.add('drag')};
split.onpointermove=e=>{if(split.classList.contains('drag'))setCart(e.clientX-posEl.getBoundingClientRect().left)};
split.onpointerup=split.onpointercancel=()=>split.classList.remove('drag');
split.ondblclick=()=>setCart(340);
split.onkeydown=e=>{const d={ArrowRight:20,ArrowLeft:-20}[e.key];if(d){e.preventDefault();setCart($('.cart').offsetWidth+d)}};

const ZOOMS=[.8,1,1.2,1.35,1.5];let zi=1;
function setZoom(i,anim){zi=Math.max(0,Math.min(ZOOMS.length-1,i));
 const old=anim&&!calm()?[...$('#grid').children].map(c=>c.getBoundingClientRect()):null;
 $('#grid').classList.remove('enter');$('#grid').style.setProperty('--z',ZOOMS[zi]);
 if(old)[...$('#grid').children].forEach((c,k)=>{const a=old[k],n=c.getBoundingClientRect();c.animate([{transformOrigin:'0 0',transform:`translate(${a.left-n.left}px,${a.top-n.top}px) scale(${a.width/n.width},${a.height/n.height})`},{transformOrigin:'0 0',transform:'none'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'})});
 R.querySelectorAll('[data-z]').forEach((d,k)=>d.classList.toggle('on',k===zi));$('#zOut').disabled=!zi;$('#zIn').disabled=zi===ZOOMS.length-1;store.set('pos.zoom',zi)}
$('#zOut').onclick=()=>setZoom(zi-1,true);$('#zIn').onclick=()=>setZoom(zi+1,true);$('#dots').onclick=e=>{const d=e.target.closest('[data-z]');if(d)setZoom(+d.dataset.z,true)};

(async()=>{
 setZoom(+(store.get('pos.zoom')??1));
 showCats(store.get('pos.cats')!=='0');
 if(store.get('pos.cartw'))posEl.style.setProperty('--cartw',store.get('pos.cartw')+'px');
 R.querySelectorAll('[data-ic]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.ic)));
 $('#profile').textContent=CONFIG.profile;
 let iv;const tick=()=>{if(!host.isConnected){clearInterval(iv);return}$('#clock').textContent=when(new Date())};tick();iv=setInterval(tick,15000);
 [products,customers]=[await API.getProducts(),await API.getCustomers()];
 drawCart();drawProducts(true);
})();

/* طباعة الإيصال: داخل Shadow DOM لا تنفع أنماط الطباعة العامة، فنطبع الإيصال وحده من إطار مخفي */
function printReceipt(){
  const rc=$('.rc');if(!rc)return;
  const f=document.createElement('iframe');f.style.cssText='position:fixed;inset-inline-end:0;bottom:0;width:0;height:0;border:0';
  document.body.append(f);
  const d=f.contentDocument;d.open();
  d.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>body{font-family:Plex,Tahoma,sans-serif;font-size:12px;color:#18202f;padding:12px}.rc{text-align:center;max-width:330px;margin:auto}table{width:100%;border-collapse:collapse;margin:8px 0;font-size:11px}th{color:#6b7385;font-weight:500}td,th{padding:5px 2px;border-bottom:1px solid #e9edf3;text-align:start}.kv{display:flex;justify-content:space-between;gap:8px;padding:3px 0;text-align:start}.bars{height:46px;margin:12px 20px 4px;direction:ltr}</style></head><body>'+rc.outerHTML+'</body></html>');
  d.close();
  setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){}setTimeout(()=>f.remove(),1500)},200);
}

}

window.POSX={CONFIG,DB,API,mount:posxMount};
/* v1599: التسجيل في PAGES بتاع البرنامج بيحصل من سكربت المضيف */
})();
