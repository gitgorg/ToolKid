//file operations for nodeJS
interface ToolKid_file { file: TK_file_file }
interface TK_file_file {
    getExtension(
        path: string
    ): string,
    getName(
        path: string
    ): string,
    getName(
        path: any
    ): CustomError
    loopFiles: LibraryFiles_file["loopFiles"],
    read: LibraryFiles_file["readFile"],
    register(
        path: string
    ): void | CustomError,
    registerDependencies(
        fileName: string, ...dependencies: string[]
    ): void,
}



(function TK_File_init() {
    const { createSimpleRX, createStringChecker } = ToolKid.getCoreModule("regularExpression");
    const fileRegistry = new Map() as Map<string, string>;
    const publicExports = module.exports = <TK_file_file>{};

    const { createCustomError } = ToolKid.getCoreModule("core");



    const basePathRX = /^\.{0,1}\/{0,1}/;
    const createPathRX = function (path: string): RegExp {
        return new RegExp("^" + path.replace(basePathRX, ""));
    };

    publicExports.getExtension = function TK_File_getExtension(path) {
        const fileName = publicExports.getName(path);
        const position = fileName.lastIndexOf(".");
        return (position === -1)
            ? ""
            : fileName.slice(position + 1).toLocaleLowerCase();
    };

    publicExports.getName = function TK_File_getName(path) {
        if (typeof path !== "string") {
            return <any>createCustomError("path needs to be String but is:", path);
        }
        let parts = path.trim().split(/\/|\\/);
        return parts[parts.length - 1];
    };

    if (typeof Element !== "undefined") {
        publicExports.loopFiles = function TK_File_loopFilesClient(inputs) {
            const { includes, excludes, execute } = <Dictionary>inputs;
            if (includes instanceof Array) {
                includes.forEach(function (pattern, index) {
                    if (typeof pattern === "string") {
                        includes[index] = createSimpleRX(pattern);
                    }
                });
            }
            if (excludes instanceof Array) {
                excludes.forEach(function (pattern, index) {
                    if (typeof pattern === "string") {
                        excludes[index] = createSimpleRX(pattern);
                    }
                });
            }
            const pathRX = (inputs.path instanceof Array)
                ? new RegExp(inputs.path.map(createPathRX).join("|"))
                : createPathRX(inputs.path);
            const checkExtra = createStringChecker({ includes, excludes });
            fileRegistry.forEach(function TK_File_loopFilesPath(path) {
                if (pathRX.test(path) && checkExtra(path)) {
                    execute(path);
                }
            });
            return; // tsc...
        }
    };

    publicExports.register = function TK_File_register(path) {
        const fileName = publicExports.getName(path);
        const registeredPath = fileRegistry.get(fileName);
        if (registeredPath === path) { // allready known
            return;
        }

        if (registeredPath === undefined) { // not yet known
            fileRegistry.set(fileName, path);
            return;
        }

        // diverging path informations
        const error = new Error("TK_File_register - fileName allready in use") as CustomError;
        error.details = {
            knownPath: registeredPath,
            newPath: path,
        };
        fileRegistry.set(fileName, path);
        return error;
    };



    if (typeof ToolKid !== "undefined") {
        if (typeof Element === "undefined") {
            const LibraryFiles = ToolKid.getCoreModule("files");
            publicExports.loopFiles = LibraryFiles.loopFiles;
            publicExports.read = LibraryFiles.readFile;
        }
        ToolKid.register({ section: "file", entries: publicExports });
    }
    Object.freeze(publicExports);
})();