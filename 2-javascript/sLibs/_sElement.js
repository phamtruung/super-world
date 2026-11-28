export const sElement = {
    Tag: {
        div: 'div',
        p: 'p',
        select: 'select',
        option: 'option',
        optionGroup: 'optgroup',
        image: 'img',
        input: 'input',
        textArea: 'textarea',
        button: 'button'
    },
    Type: {
        number: 'number',
        text: 'text',
        datetime: 'datetime-local',
        color: 'color',
        file: 'file'
    },
    _create(tagName, classList=[], id) {
        const el = document.createElement(tagName);
        classList.forEach(className => {
            el.classList.add(className);
        });
        if (id !== undefined) el.id = id
        return el;
    },
    div(classList, id) {
        return this._create(this.Tag.div, classList, id);
    },
    text(value, classList, id) {
        const el = this._create(this.Tag.p, classList, id);
        el.textContent = value;
        return el;
    },
    button(textContent, classList, id) {
        const el = this._create(this.Tag.button, classList, id);
        el.textContent = textContent;
        return el;
    },
    input(type, value, placeholder, classList, id) {
        const el = this._create(this.Tag.input, classList, id);
        el.type = type;
        if (value !== undefined) el.value = value;
        if (placeholder !== undefined) el.placeholder = placeholder;
        return el;
    },
    textArea(value, rows=4, classList, id) {
        const el = this._create(this.Tag.textArea, classList, id);
        el.rows = rows;
        if (value !== undefined) el.value = value;   
        return el;
    },
    select(optionsDict, classList, id) {
        const el = this._create(this.Tag.select, classList, id);
        if (optionsDict) {
            Object.entries(optionsDict).forEach(([id, name]) => {
                const option = this._create(this.Tag.option);
                option.value = id;
                option.textContent = name;
                el.append(option);
            }); 
        }
        return el;
    },
    selectGroup(groupOptionsDict, classList, id) {
        const el = this._create(this.Tag.select, classList, id);         
        Object.entries(groupOptionsDict).forEach(([groupName, options]) => {
            const group = this._create(this.Tag.optionGroup, classList);
            group.label = groupName;
            Object.entries(options).forEach(([id, name]) => {
                const option = this._create(this.Tag.option);
                option.value = groupName + "." + id;
                option.textContent = name;
                group.append(option);
            });
            el.append(group);
        });
        return el;
    },
    image(imageFile, classList, id) {
        const el = this._create(this.Tag.image, classList, id);
        if (imageFile !== undefined) el.src = imageFile;
        return el
    },
}