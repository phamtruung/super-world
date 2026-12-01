// #region Constant
const App = {
    name: "Địa Chính Trị",
    version: "0.1.4",
    create: "2026-11-14",
    prefix: 'w',
    fileInfo: "1-data/dataCountriesInfo.csv",
    fileGeo: "1-data/countries_lite.json",
    folderFlag: "1-data/svg",
}
const Class = {
    flag: App.prefix + "Flag",
    country: App.prefix + "Country",
    select: App.prefix + "Select",
    density: App.prefix + "Density",
    allies: "đồng-minh",
    enemies: "đối-thủ",
    import: "nhập-khẩu",
    export: "xuất-khẩu",

}
const ID = {
    divSearch: App.prefix + "DivSearch",
    search: App.prefix + "Search",
    searchResult: App.prefix + "SearchReult",
    svg: App.prefix + "Svg",
    svgGroup: App.prefix + "SvgGroup",
    panelDetail: App.prefix + "PanelDetail",
    zoomBtn: App.prefix + "ZoomButton",
}
const Text = {
    logo: 'Logo',
    iso3: 'Logo.iso3.value',
    name: 'Logo.name.value',
    ten: 'Logo.Tên.value',
    dong_minh: 'Chính Trị.Đồng Minh.value',
    dong_minh_filter: 'Chính Trị.Đồng Minh',
    doi_thu: 'Chính Trị.Đối Thủ.value',
    xuat_khau: 'Kinh Tế.Xuất Khẩu.value',
    nhap_khau: 'Kinh Tế.Nhập Khẩu.value',

    value: 'value',
    unit: 'unit',
    notConfirm: 'Chưa Được Công Nhận',
    idError: '-99',
    placeholder: 'Tìm nước theo tên',
    dontShowList: [
        "Logo", 
        "Thủ Đô", 
        "Tên Tiền", 
        "GDP", 
        "PPP", 
        "Tổng Xuất Khẩu", 
        "Tổng Nhập Khẩu",
        "Quân Lính",
        "Quốc Phòng",
        "Đồng Minh",
        "Đối Thủ",
        "Xuất Khẩu",
        "Nhập Khẩu"
    ],
    relationsList: [
        // 'Chính Trị.Đồng Minh',
        // 'Chính Trị.Đối Thủ',
        // 'Kinh Tế.Xuất Khẩu',
        // 'Kinh Tế.Nhập Khẩu',
    ],
    iconZoom: 'R',
}
const Method = {
    changeFilter: App.prefix + 'changeFilter',
    clickFilterTitle: App.prefix + 'clickFilterTitle',
    clickCountry: App.prefix + 'clickCountry',
    clickCountryZoom: App.prefix + 'clickCountryZoom',
    zoomAll: App.prefix + 'zoomAll',
    search: App.prefix + 'search',
}

// #region sWorld
const sWorld = {
    
    // #region Data
    Data: {
        _countries: [],
        async init() {
            this._countries = await sRead.csv3Header(App.fileInfo);
        },
        findCountry(iso3) {
            return sObject.findObj(this._countries, Text.iso3, iso3);
        },
        findCountryByName(findName) {
            const countriesEnglish = sObject.filterObj(this._countries, Text.name, findName);
            const countriesVietnam = sObject.filterObj(this._countries, Text.ten, findName);

            return [...new Set([
                ...countriesEnglish,
                ...countriesVietnam
            ])];        
        },
        getRelations(iso3, stringPath) {
            const country = sWorld.Data.findCountry(iso3);
            const enemies = sObject.get(country, stringPath);

            if (!enemies) {
                return [];
            }
            return enemies.trim().split(/\s+/)
        },
        getAllRelations(stringPath) {
            const relations = new Set();

            sWorld.Data._countries.forEach(country => {
                const iso3 = sObject.get(country, Text.iso3);
                const rawData = sObject.get(country, stringPath);

                if (!rawData) return;

                rawData.trim().split(/\s+/).forEach(relationIso3 => {
                    const relation = [iso3, relationIso3].sort().join('-');
                    relations.add(relation);
                });
            });

            return [...relations];
        },
        getPropertiesObj() {
            if (!this._countries?.length) {
                return {};
            }
            const excluded = new Set(Text.dontShowList);
            const sample = this._countries[0];
            const result = {};
            for (const [groupName, properties] of Object.entries(sample)) {
                if (excluded.has(groupName)) {
                    continue;
                }
                const groupOptions = {};
                for (const [property, info] of Object.entries(properties)) {
                    if (!excluded.has(property)) {
                        const label = info.unit
                            ? `${property} (${info.unit})`
                            : property;

                        groupOptions[property] = label;
                    }
                }
                if (Object.keys(groupOptions).length > 0) {
                    result[groupName] = groupOptions;
                }
            }
            return result;
        },
        getFilterObj(input) {
            const iso3 = Text.iso3;
            const strPathValue = `${input}.${Text.value}`
            const strPathUnit = `${input}.${Text.unit}`

            const objFilter = sObject.extractObject(this._countries, iso3, strPathValue);

            let data = null;

            const values = sObject.extractList(this._countries, strPathValue);
            const units = sObject.extractList(this._countries, strPathUnit);
            const unit = units[0];
            if (unit) {
                const range = sClassifier.quantile(values, 9);
                const classify = sObject.classify(objFilter, range);
                data = Object.fromEntries(
                    range.map((from, i) => {
                        const values = classify[from] || [];
                        const to = range[i + 1];

                        const label = to !== undefined
                            ? `${sNumber.format(from, 1)} - ${sNumber.format(to, 1)} ${unit}`
                            : `≥ ${sNumber.format(from, 1)} ${unit}`;

                        return [
                            label,
                            {
                                values,
                                className: `${Class.density}${i + 1}`
                            }
                        ];
                    })
                );
            } else {
                data = sObject.reverse(objFilter);
                data = Object.fromEntries(
                    Object.entries(data).map(([key, values]) => {
                        return [
                            key,
                            {
                                values,
                                className: sString.stringToSlug(key)
                            }
                        ];
                    })
                );            
            }
            return data
        },
    },
    // #region DivFilter
    DivFilter: {
        elSelectGroup: null,
        elResult: null,

        init(elFather) {
            // Element
            const el = sElement.div([
                sStyle.ClassName.layoutPanel,
                sStyle.ClassName.divCol, 
            ]);
            elFather.appendChild(el);

            // SelectGroup
            const selectGroupObj = sWorld.Data.getPropertiesObj();
            this.elSelectGroup = sElement.selectGroup(
                selectGroupObj,
                [sStyle.ClassName.showBorder],
            )
            el.append(this.elSelectGroup);

            // Filter Result
            this.elResult = sElement.div(
                [
                    sStyle.ClassName.divCol, 
                    sStyle.ClassName.divScroll,
                ],
            );
            el.append(this.elResult);

            // Change
            sEvent.change(this.elSelectGroup, Method.changeFilter);

            this.renderFilter();

        },
        renderFilter() {
            sWorld.DivFilter.elResult.innerHTML = '';
            const filterValue = sWorld.DivFilter.elSelectGroup.value;
            if (!Text.relationsList.includes(filterValue)) {
                const filterData = sWorld.Data.getFilterObj(filterValue);

                Object.entries(filterData).forEach(([filterName, countries]) => {


                    // Filter
                    const elFilter = sElement.div([
                        sStyle.ClassName.divCol,
                        sStyle.ClassName.showClick,
                        countries.className
                    ])
                    sWorld.DivFilter.elResult.appendChild(elFilter);

                    // Title
                    const elTitle = sElement.div([
                        sStyle.ClassName.divRow,
                    ]);
                    elTitle.append(
                        sElement.text(filterName, [sStyle.ClassName.textLabel, sStyle.ClassName.textBold]),
                        sElement.text(`(${countries.values.length})`)
                    )
                    elFilter.appendChild(elTitle);

                    // List
                    const elList = sElement.div([sStyle.ClassName.divCol]);
                    elFilter.appendChild(elList);

                    sEvent.click(elTitle, Method.clickFilterTitle, {el: elList, data: countries});
                })
            }            
        },
        renderCountries({el, data}) {
            if (el.classList.contains("open")) {
                el.innerHTML = ""
            } else {
                const strValue = sWorld.DivFilter.elSelectGroup.value
                const listPath = strValue.split(".");
                data.values.forEach(iso3 => {
                    const elCountryRow = sElement.div([
                        sStyle.ClassName.divRow,
                        sStyle.ClassName.showAlpha,
                        sStyle.ClassName.showClick
                    ]);
                    el.appendChild(elCountryRow);

                    // Name
                    const country = sWorld.Data.findCountry(iso3)
                    const name = country.Logo.name.value;
                    const elName = sElement.text(name, [sStyle.ClassName.textLabel]);
                    elCountryRow.appendChild(elName);

                    const contentObj = sObject.getByListPath(country, listPath)
                    const unit = contentObj.unit;
                    if (unit) {
                        const value = sNumber.format(contentObj.value, 1);
                        elCountryRow.appendChild(sElement.text(value))
                        elCountryRow.appendChild(sElement.text(`(${unit})`))

                    }
                    sEvent.click(elCountryRow, Method.clickCountryZoom, iso3);

                });
            }
            el.classList.toggle("open");
        },
    },
    // #region DivMap
    DivMap: {
        async init(elFather) {
            const geometryJson = await sRead.json(App.fileGeo);

            // Map
            const elMap = sElement.div([
                sStyle.ClassName.divSpan,
            ]);
            elFather.appendChild(elMap);

            // SVG
            this.elSVG = sSVG.svg();
            this.elSVG.id = ID.svg
            elMap.appendChild(this.elSVG);

            // SVG Group
            this.elSvgGroup = sSVG.svgGroup();
            this.elSvgGroup.id = ID.svgGroup;
            this.elSVG.appendChild(this.elSvgGroup);

            // Load Map
            sSVG.svgDrawGeojson(this.elSvgGroup, geometryJson, "-99", [Class.country]);
            sSVG.enableMouse(this.elSVG, this.elSvgGroup);
            sSVG.enableTouch(this.elSVG, this.elSvgGroup);

            this.renderMapByFilter();
            this.listen();
        },
        renderMapByFilter() {
            const filterValue = sWorld.DivFilter.elSelectGroup.value;
            const elSvgGroup = document.getElementById(ID.svgGroup);

            if (Text.relationsList.includes(filterValue)) {
                const stringPath = filterValue + ".value";
                const className = sString.stringToSlug(filterValue.split(".")[1]);
                const allRelations = sWorld.Data.getAllRelations(stringPath);
                sWorld.DivMap.clearRelations();
                sSVG.resetClassName(elSvgGroup, Class.country);
                if (allRelations) {
                    allRelations.forEach(relation => {
                        const listIso3 = relation.split("-");
                        sSVG.draw2Relations(elSvgGroup, listIso3[0], listIso3[1], className);
                    })
                }

            } else {
                const filterData = sWorld.Data.getFilterObj(sWorld.DivFilter.elSelectGroup.value);
                sSVG.resetClassName(elSvgGroup, Class.country);
                sSVG.addClassToPolygons(elSvgGroup, filterData);
            }
        },
        clickCountry(iso3) {
            const filterValue = sWorld.DivFilter.elSelectGroup.value;
            const filterData = sWorld.Data.getFilterObj(sWorld.DivFilter.elSelectGroup.value);
            const elSvgGroup = document.getElementById(ID.svgGroup);
            if (Text.relationsList.includes(filterValue)) {
                sSVG.resetClassName(elSvgGroup, Class.country);
            } else {
                sSVG.resetClassName(elSvgGroup, Class.country);
                sSVG.addClassToPolygonsByID(elSvgGroup, filterData, iso3, Class.select);
            }

            // Find Relations
            sWorld.DivMap.drawRelations(iso3);
        },
        clickCountryZoom(iso3) {
            sWorld.DivMap.clickCountry(iso3);
            sWorld.DivMap.zoomToCountry(iso3);
        },
        zoomToCountry(iso3) {
            const elSvg = document.getElementById(ID.svg);
            const elSvgGroup = document.getElementById(ID.svgGroup);
            sSVG.zoomToPolygonByID(elSvg, elSvgGroup, iso3);
        },
        zoomAll() {
            const elSvg = document.getElementById(ID.svg);
            const elSvgGroup = document.getElementById(ID.svgGroup);
            sSVG.zoomToFit(elSvg, elSvgGroup);
        },
        clearRelations() {
            const elSvgGroup = document.getElementById(ID.svgGroup);

            elSvgGroup
                .querySelectorAll("path")
                .forEach(el => el.remove());
        },
        drawRelations(iso3) {
            this.clearRelations();
            const elSvgGroup = document.getElementById(ID.svgGroup);

            const listAllies = sWorld.Data.getRelations(iso3, Text.dong_minh);
            sSVG.drawRelations(elSvgGroup, iso3, listAllies, Class.allies, 0.1);

            const listEnemies = sWorld.Data.getRelations(iso3, Text.doi_thu);
            sSVG.drawRelations(elSvgGroup, iso3, listEnemies, Class.enemies, 0.05);

            const listImports = sWorld.Data.getRelations(iso3, Text.nhap_khau);
            sSVG.drawRelations(elSvgGroup, iso3, listImports, Class.import, 0.3);

            const listExports = sWorld.Data.getRelations(iso3, Text.xuat_khau);
            sSVG.drawRelations(elSvgGroup, iso3, listExports, Class.export, 0.2);

        },
        listen() {
            const elSvgGroup = document.getElementById(ID.svgGroup);
            elSvgGroup.querySelectorAll("polygon").forEach(polygon => {
                sEvent.click(polygon, Method.clickCountry, polygon.id);
            });
        }

    },
    // #region DivDetail
    DivDetail: {
        init(elFather) {
            const elPanelDetail = sElement.div(
                [
                    sStyle.ClassName.layoutPanel,
                    sStyle.ClassName.divCol,
                ],
                ID.panelDetail
            );
            elFather.appendChild(elPanelDetail);
        },
        renderDetail(iso3) {
            const country = sWorld.Data.findCountry(iso3);
            const elPanelDetail = document.getElementById(ID.panelDetail);
            elPanelDetail.innerHTML = ""
            if (country) {
                sWorld.DivDetail.countryConfirm(elPanelDetail, country);
            } else {
                sWorld.DivDetail.countryNotConfirm(elPanelDetail, iso3);
            }
        },
        countryNotConfirm(elFather, name) {
            const elCountry = sElement.div();
            // Name
            const elName = sElement.text(name, [sStyle.ClassName.textBold]);
            elCountry.appendChild(elName);

            // Description
            const elDescription = sElement.text(Text.notConfirm);
            elCountry.appendChild(elDescription);

            elFather.appendChild(elCountry);
        },
        countryConfirm(elFather, country) {
            const elCountryName = sElement.div();
            const elCountryDetail = sElement.div([
                sStyle.ClassName.divScroll
            ]);

            // Group Content
            Object.entries(country).forEach(([groupName, groupContent]) => {
                if (groupName === Text.logo) {
                    sWorld.DivDetail.countryTile(elCountryName, country);
                } else {
                    sWorld.DivDetail.countryDetail(elCountryDetail,groupName, groupContent)
                }
            })
            elFather.append(elCountryName, elCountryDetail);
        },
        countryTile(elCountry, country) {
            // Flag
            const iso2 = country.Logo.iso2.value;
            const elFlag = sElement.image(`
                ${App.folderFlag}/${iso2.toLowerCase()}.svg`,
                [Class.flag]
            )
            elCountry.appendChild(elFlag);

            // Name
            const name = sObject.get(country, Text.name);
            const ten = sObject.get(country, Text.ten);
            let countryTile;
            if (name === ten) countryTile = name;
            else countryTile = `${name} (${ten})`
            const elName = sElement.text(countryTile, [sStyle.ClassName.showStrong]);
            elCountry.appendChild(elName);
        },
        countryDetail(elFather, groupName, groupContents) {
            // elGroup
            const className = sString.stringToSlug(groupName);
            const elGroup = sElement.div([
                sStyle.ClassName.divCol,
                className
            ]);

            // GroupName
            const elGroupName = sElement.text(
                groupName, 
                [
                    sStyle.ClassName.textBold,
                    sStyle.ClassName.showUnderline,
                ]
            );
            elGroup.appendChild(elGroupName);

            // GroupContents
            Object.entries(groupContents).forEach(([label, detail]) => {
                const elRowDetail = sWorld.DivDetail.attributeDetail(label, detail);
                elGroup.appendChild(elRowDetail);
            })

            elFather.appendChild(elGroup);
        },
        attributeDetail(label, detail) {
            // el
            const el = sElement.div([
                sStyle.ClassName.divRow, 
                sStyle.ClassName.showAlpha
            ]);

            // label
            const elLabel = sElement.text(label, [sStyle.ClassName.textLabel]);
            el.appendChild(elLabel);

            // Value
            const elValue = sElement.text(
                sNumber.format(detail.value), 
                [sStyle.ClassName.textBold]);
            el.appendChild(elValue);

            // Unit
            if (detail.unit) {
                const elUnit = sElement.text(`(${detail.unit})`);
                el.appendChild(elUnit);
            }

            return el;
        }
    },
    // #region DivSearch
    DivSearch: {
        init(elFather) {
            // Element
            const el = sElement.div(
                [sStyle.ClassName.divCol],
                ID.divSearch
            );
            elFather.appendChild(el);

            // Search
            const elRow = sElement.div([sStyle.ClassName.divRowNoWrap])
            el.appendChild(elRow);

            const elSearchInput = sElement.input(
                sElement.Type.text, 
                "", 
                Text.placeholder, 
                [sStyle.ClassName.showBorder],
                ID.search
            );
            elRow.appendChild(elSearchInput);
            sEvent.input(elSearchInput, Method.search)

            // Zoom Button
            const elZoomBtn = sElement.text(Text.iconZoom, [sStyle.ClassName.buttonIcon], ID.zoomBtn);
            sEvent.click(elZoomBtn, Method.zoomAll)
            elRow.appendChild(elZoomBtn);

            // Search Result
            const elSearchResult = sElement.div(
                [sStyle.ClassName.divCol], 
                ID.searchResult
            );
            el.appendChild(elSearchResult);

        },
        showResult() {
            const elSearchInput = document.getElementById(ID.search);
            const elSearchResult = document.getElementById(ID.searchResult);

            const countries = sWorld.Data.findCountryByName(elSearchInput.value);
            if (countries) {
                elSearchResult.innerHTML = "";
                countries.forEach(country => {
                    const name = sObject.get(country, Text.name);
                    const ten = sObject.get(country, Text.ten);
                    let countryTile;
                    if (name === ten) countryTile = name;
                    else countryTile = `${name} (${ten})`
                    const elCountry = sElement.text(
                        countryTile,
                        [sStyle.ClassName.showAlpha, sStyle.ClassName.showClick]
                    );
                    sEvent.click(elCountry, Method.clickCountryZoom, sObject.get(country, Text.iso3))
                    elSearchResult.appendChild(elCountry);
                })
            }
        },
        clear() {
            const elSearchInput = document.getElementById(ID.search);
            const elSearchResult = document.getElementById(ID.searchResult);
            elSearchResult.innerHTML = "";
            elSearchInput.value = "";
        }
    },
    // #region DivMain
    DivMain: {
        async init(elFather) {
            const elMain = sElement.div([sStyle.ClassName.layoutMain]);
            elFather.appendChild(elMain);

            // Filter
            sWorld.DivFilter.init(elMain);

            // Map
            const elMap = sElement.div([sStyle.ClassName.divSpan]);
            elMain.appendChild(elMap);
            sWorld.DivSearch.init(elMap);
            await sWorld.DivMap.init(elMap);

            // Detail
            sWorld.DivDetail.init(elMain);

        },
        bind() {
            sEvent.add(Method.changeFilter, sWorld.DivFilter.renderFilter);
            sEvent.add(Method.changeFilter, sWorld.DivMap.renderMapByFilter);

            sEvent.add(Method.clickFilterTitle, sWorld.DivFilter.renderCountries);

            sEvent.add(Method.clickCountry, sWorld.DivDetail.renderDetail);
            sEvent.add(Method.clickCountry, sWorld.DivMap.clickCountry);

            sEvent.add(Method.clickCountryZoom, sWorld.DivMap.clickCountryZoom);
            sEvent.add(Method.clickCountryZoom, sWorld.DivDetail.renderDetail);
            sEvent.add(Method.clickCountryZoom, sWorld.DivSearch.clear);

            sEvent.add(Method.zoomAll, sWorld.DivMap.zoomAll);
            sEvent.add(Method.search, sWorld.DivSearch.showResult)
        },
    },
    // #region install
    async install(elFather) {
        // Install Data
        await sWorld.Data.init();

        // Div Main
        await sWorld.DivMain.init(elFather);
        sWorld.DivMain.bind();
        sWorld.DivMap.zoomAll();
    }
}
