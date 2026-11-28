export const sString = {
    UUID() {
        return Date.now().toString(36) +
            Math.random().toString(36).slice(2, 8);
    },
    stringToSlug(text) {
        return text.toLowerCase().replace(/\s+/g, '-');
    },
    stringToSlugRemoveUnicode(text = "") {
        return text
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d")
            .replace(/[^a-z0-9\s-]/g, "")
            .trim()
            .replace(/\s+/g, "-")
            .replace(/-+/g, "-");
    },
    slugToString(slug = "") {
        return slug
            .trim()
            .split("-")
            .filter(Boolean)
            .map(
                word =>
                    word.charAt(0).toUpperCase() +
                    word.slice(1)
            )
            .join(" ");
    }
}