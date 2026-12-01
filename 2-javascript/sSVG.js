const sSVG = {
    Tag: {
        svg: 'svg',
        svgNS: 'http://www.w3.org/2000/svg',
        svgGroup: 'g',
        polygon: 'polygon',
        image: 'image',
        line: 'line',
        path: 'path',
        circle: 'circle',
    },
    GeoType: {
        Polygon: 'Polygon',
        MultiPolygon: 'MultiPolygon'
    },
    Attribute: {
        transform: 'transform',
        points: 'points',
        x1: 'x1',
        x2: 'x2',
        y1: 'y1',
        y2: 'y2',
    },
    Transform: {
        translate: 'translate',
        scale: 'scale'
    },
    EventType: {
        wheel: 'wheel',
        mousedown: 'mousedown',
        mousemove: 'mousemove',
        mouseup: 'mouseup',
        mouseleave: 'mouseleave',
        touchstart: 'touchstart',
        touchmove: 'touchmove',
        touchend: 'touchend',
        touchcancel: 'touchcancel',
    },
    View: {
        scale: 1,
        translateX: 0,
        translateY: 0,
        isDragging: false,
        startX: 0,
        startY: 0,
    },
    // #region create
    _createNS(tagName, classList = []) {
        const el = document.createElementNS(this.Tag.svgNS, tagName);
        classList.forEach(className => {
            el.classList.add(className);
        });
        return el;
    },
    svg(classList) {          
        return this._createNS(this.Tag.svg, classList);
    },
    svgGroup(classList) {
        return this._createNS(this.Tag.svgGroup, classList);
    },
    svgPolygon(points, classList) {
        const el = this._createNS(this.Tag.polygon, classList);
        el.setAttribute(this.Attribute.points, points);
        return el;
    },
    svgDrawGeojson(elSvgGroup, geoData, iso3Error, classList) {
        elSvgGroup.innerHTML = "";
        geoData.features.forEach(feather => {
            let iso3 = feather.properties.iso3;
            if (iso3 === iso3Error) iso3 = feather.properties.name;

            const geometry = feather.geometry;
            const typeGeometry = geometry.type;
            let listOfPolygons = [];
            if (typeGeometry === this.GeoType.Polygon) {
                listOfPolygons = [geometry.coordinates];
            }
            if (typeGeometry === this.GeoType.MultiPolygon) {
                listOfPolygons = geometry.coordinates;
            }
            listOfPolygons.forEach(polygon => {
                polygon.forEach(ring => {
                    const points = ring.map(coord => {
                        const x = (coord[0] + 180) * 5;
                        const y = (90 - coord[1]) * 5;
                        return `${x},${y}`;
                    }).join(" ");
                    const elPolygon = this.svgPolygon(points, classList);
                    elPolygon.id = iso3;
                    elSvgGroup.append(elPolygon);
                });
            });
        });
    },
    addClassToPolygons(elSvgGroup, data) {
        Object.values(data).forEach(group => {
            group.values.forEach(id => {
                const polygons = elSvgGroup.querySelectorAll(`[id="${id}"]`);

                polygons.forEach(polygon => {
                    polygon.classList.add(group.className);
                });
            });
        });
    },
    addClassToPolygonsByID(elSvgGroup, data, selectID, className) {
        Object.values(data).forEach(group => {
            group.values.forEach(id => {
                const polygons = elSvgGroup.querySelectorAll(`[id="${id}"]`);

                polygons.forEach(polygon => {
                    if (polygon.id === selectID) {
                        polygon.classList = className;
                    } else {
                        polygon.classList.add(group.className);
                    }
                });
            });
        });
    },
    resetClassName(elSvgGroup, className) {
        elSvgGroup.querySelectorAll("polygon").forEach(polygon => {
            polygon.setAttribute("class", className);
        });
    },
    // #region svgGroupTransform
    svgGroupTransform(elSvgGroup) {
        const translateValue = `(${this.View.translateX},${this.View.translateY})`;
        const scaleValue = `(${this.View.scale})`;
        elSvgGroup.setAttribute(
            this.Attribute.transform, 
            `${this.Transform.translate}${translateValue}
            ${this.Transform.scale}${scaleValue}`
        ); 
    },
    // #region enableMouse
    enableMouse(elSvg, elSvgGroup) {
        elSvg.addEventListener(this.EventType.wheel, (e) => {
            e.preventDefault();
            const rect = elSvg.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            const oldScale = this.View.scale;
            if(e.deltaY < 0) {
                this.View.scale *= 1.05
            } else {
                this.View.scale *= 0.95
            }
            const worldX = (mouseX - this.View.translateX) / oldScale;
            const worldY = (mouseY - this.View.translateY) / oldScale;
            this.View.translateX = mouseX - (worldX * this.View.scale);
            this.View.translateY = mouseY - (worldY * this.View.scale);

            this.svgGroupTransform(elSvgGroup);
        });

        elSvg.addEventListener(this.EventType.mousedown,(e) => {
            this.View.isDragging = true;
            this.View.startX = e.clientX;
            this.View.startY = e.clientY;
        });

        elSvg.addEventListener(this.EventType.mousemove, (e) => {
            if (!this.View.isDragging) return;
            this.View.translateX += e.clientX - this.View.startX;
            this.View.translateY += e.clientY - this.View.startY;
            this.View.startX = e.clientX;
            this.View.startY = e.clientY;
            this.svgGroupTransform(elSvgGroup);
        });

        elSvg.addEventListener(this.EventType.mouseup,() => {
            this.View.isDragging = false;
        });

        elSvg.addEventListener(this.EventType.mouseleave, () => {
            this.View.isDragging = false;
        });

    },
    // #region zoomToPolygon
    zoomToPolygonByID(elSvg, elSvgGroup, id) {
        const polygons = elSvgGroup.querySelectorAll(`[id="${id}"]`);

        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;

        polygons.forEach(polygon => {
            const box = polygon.getBBox();
            minX = Math.min(minX, box.x);
            minY = Math.min(minY, box.y);
            maxX = Math.max(maxX, box.x + box.width);
            maxY = Math.max(maxY, box.y + box.height );
        });

        const width = maxX - minX;
        const height = maxY - minY;

        const mapRect = elSvg.getBoundingClientRect();

        const padding = 0.5;

        const scaleX = mapRect.width / width;
        const scaleY = mapRect.height / height;

        this.View.scale = Math.min(scaleX, scaleY) * padding;

        const centerX = minX + width / 2;
        const centerY = minY + height / 2;

        this.View.translateX = mapRect.width / 2 - centerX * this.View.scale;
        this.View.translateY = mapRect.height / 2 - centerY * this.View.scale;

        this.svgGroupTransform(elSvgGroup);
    },
    // #region getCenterByID
    getCenterByID(elSvgGroup, id) {
        const polygons = [...elSvgGroup.querySelectorAll(`[id="${id}"]`)];

        if (!polygons.length) {
            return null;
        }

        let largestPolygon = polygons[0];
        let maxArea = -1;

        polygons.forEach(polygon => {
            const box = polygon.getBBox();
            const area = box.width * box.height;

            if (area > maxArea) {
                maxArea = area;
                largestPolygon = polygon;
            }
        });

        if (!largestPolygon) {
            return null;
        }

        const box = largestPolygon.getBBox();

        return {
            x: box.x + box.width / 2,
            y: box.y + box.height / 2
        };
    },
    drawCircle(elSvgGroup, center, radius, className) {
        if (!center) {
            return null;
        }

        const circle = this._createNS(this.Tag.circle, [className]);
        console.log(circle)
        circle.setAttribute("cx", center.x);
        circle.setAttribute("cy", center.y);
        circle.setAttribute("r", radius);

        elSvgGroup.appendChild(circle);

        return circle;
    },
    // #region drawCurve
    drawCurve(elSvgGroup, center1, center2, className, curvature = 0.15) {
        if (!center1 || !center2) {
            return null;
        }

        const path = this._createNS(this.Tag.path, [className]);

        const x1 = center1.x;
        const y1 = center1.y;
        const x2 = center2.x;
        const y2 = center2.y;

        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;

        const dx = x2 - x1;
        const dy = y2 - y1;

        const distance = Math.hypot(dx, dy);

        const curve = distance * curvature;

        const cx = mx - (dy / distance) * curve;
        const cy = my + (dx / distance) * curve;

        path.setAttribute(
            "d",
            `M ${x1} ${y1}
            Q ${cx} ${cy}
            ${x2} ${y2}`
        );

        elSvgGroup.appendChild(path);

        return path;
    },

    // #region drawRelations
    drawRelations(elSvgGroup, id, listID, className, curvature) {
        if (listID) {
            const center = this.getCenterByID(elSvgGroup, id);
            listID.forEach(relationID => {
                const anotherCenter = this.getCenterByID(elSvgGroup, relationID);
                this.drawCurve(elSvgGroup, center, anotherCenter, className, curvature);
            });
        }
    },
    draw2Relations(elSvgGroup, id1, id2, className) {
        const center1 = this.getCenterByID(elSvgGroup, id1);
        const center2 = this.getCenterByID(elSvgGroup, id2);
        if (center1 && center2) this.drawCurve(elSvgGroup, center1, center2, className);

    },
    // #region zoomToFit
    zoomToFit(elSvg, elSvgGroup) {
        const box = elSvgGroup.getBBox();
        const mapRect = elSvg.getBoundingClientRect();

        const padding = 0.9; // 90% khung màn hình

        const scaleX = mapRect.width / box.width;
        const scaleY = mapRect.height / box.height;

        this.View.scale = Math.min(scaleX, scaleY) * padding;

        const centerX = box.x + box.width / 2;
        const centerY = box.y + box.height / 2;

        this.View.translateX =
            mapRect.width / 2 - centerX * this.View.scale;

        this.View.translateY =
            mapRect.height / 2 - centerY * this.View.scale;

        this.svgGroupTransform(elSvgGroup);
    },
    // #region getTouchDistance
    getTouchDistance(touch1, touch2) {
        const distanceX = touch2.clientX - touch1.clientX;
        const distanceY = touch2.clientY - touch1.clientY;
        return Math.sqrt(distanceX * distanceX + distanceY * distanceY);
    },
    // #region enableTouch
    enableTouch(elSvg, elSvgGroup) {
        let initialPinchDistance = null;

        elSvg.addEventListener(this.EventType.touchstart, (e) => {
            if (e.touches.length === 1) {
                this.View.isDragging = true;
                this.View.startX = e.touches[0].clientX;
                this.View.startY = e.touches[0].clientY;
            }
            if (e.touches.length === 2) {
                initialPinchDistance = this.getTouchDistance(e.touches[0], e.touches[1])
            }
        },
        {
            passive: false
        });

        elSvg.addEventListener(this.EventType.touchmove, (e) => {
            if (e.touches.length === 1 && this.View.isDragging) {
                e.preventDefault();
                const touch = e.touches[0];
                this.View.translateX += touch.clientX - this.View.startX;
                this.View.translateY += touch.clientY - this.View.startY;
                this.View.startX = touch.clientX;
                this.View.startY = touch.clientY;
                this.svgGroupTransform(elSvgGroup);
            }
            if (e.touches.length === 2) {
                e.preventDefault();
                const currentDistance = this.getTouchDistance(e.touches[0], e.touches[1])

                if (initialPinchDistance) {
                    const rect = elSvg.getBoundingClientRect();
                    const centerX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
                    const centerY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
                    const oldScale = this.View.scale;
                    const zoomFactor = currentDistance / initialPinchDistance;
                    this.View.scale *= zoomFactor;

                    const worldX = (centerX - this.View.translateX) / oldScale;
                    const worldY = (centerY - this.View.translateY) / oldScale;
                    this.View.translateX = centerX - worldX * this.View.scale;
                    this.View.translateY = centerY - worldY * this.View.scale;
                    this.svgGroupTransform(elSvgGroup);
                }
                initialPinchDistance = currentDistance;
            }
        },
        {
            passive: false
        }
        );

        elSvg.addEventListener(this.EventType.touchend, () => {
            this.View.isDragging = false;
            initialPinchDistance = null;
        });

        elSvg.addEventListener(this.EventType.touchcancel, () => {
            this.View.isDragging = false;
            initialPinchDistance = null;
        });
    },

}