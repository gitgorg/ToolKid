interface ToolKid_file { dataTypes: TK_DataTypes_file }
interface TK_DataTypes_file { string: TK_DataTypesString_file }
interface TK_DataTypesString_file {
    decodeJSON(
        JSON: string
    ): any | CustomError,
    /**
     * same interface as JSON.stringify
     * @param value to be converted
     * @param replacer ? function that transforms the results
     * @param space ? adds indentation, white space, and line break characters
     */
    encodeJSON(
        value: any,
        replacer?: { (this: any, key: string, value: any): any },
        space?: string,
    ): string | CustomError,
}



(function TK_DataTypesString_init() {
    const { createCustomError } = ToolKid.getCoreModule("core");



    const publicExports = module.exports = <TK_DataTypesString_file>{};

    publicExports.decodeJSON = function TK_DataTypesString_decodeJSON(string) {
        if (typeof string !== "string") {
            return createCustomError("JSON decoding tried on invalid datatype", {
                datatype: typeof string, value: string
            });
        }
        try {
            return JSON.parse(string);
        } catch (detail) {
            return createCustomError("JSON decoding failed", { value: string, detail });
        }
    };

    publicExports.encodeJSON = function TK_DataTypesString_encodeJSON(
        value, replacer, space
    ) {
        try {
            const result = JSON.stringify(value, replacer, space);
            return (result === undefined)
                ? createCustomError("can't entcode empty value to JSON", value)
                : result;
        } catch (detail) {
            return createCustomError("JSON encoding failed", { value, detail });
        }
    };

    Object.freeze(publicExports);
    if (typeof ToolKid !== "undefined") {
        ToolKid.register({ section: "dataTypes", subSection: "string", entries: publicExports });
    }
})();