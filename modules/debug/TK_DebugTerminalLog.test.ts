(function TK_DebugTerminal_test() {
    const Debug = ToolKid.debug;
    const Terminal = Debug.terminal;
    const { colorStrings, disableLogs, getColorCode, logCustomError, logError } = Terminal;
    const { assert, test } = Debug.test;



    const colors = <Dictionary>{};
    test({
        subject: getColorCode,
        execute: function collectImportantColors() {
            ["grey", "white", "cyan", "orange", "red"].forEach(function (name) {
                colors[name] = getColorCode(<any>name);
                const testInputs = <Dictionary>{};
                testInputs["type of " + name] = {
                    value: typeof colors[name],
                    shouldBe: "string"
                };
                assert(testInputs);
            });
        }
    });

    test({
        subject: colorStrings,
        execute: function basic() {
            assert({
                "mixed values": {
                    value: colorStrings({
                        colorName: "orange", prefix: "text", values: [10, null, "text2"]
                    }),
                    shouldBe: [
                        colors.orange + "text" + colors.white,
                        10,
                        null,
                        colors.orange + "text2" + colors.white
                    ]
                },
                "combined strings": {
                    value: colorStrings({
                        colorName: "red", values: ["A", "B", "C", {}, "D", "E"]
                    }),
                    shouldBe: [
                        colors.red + "A, B, C" + colors.white,
                        {},
                        colors.red + "D, E" + colors.white
                    ],
                    toleranceDepth: 2
                }
            });
        }
    });



    const registerMessage = function TK_DebugTerminalLog_registerMessage(
        messages: any[][], ...inputs: any[]
    ) {
        messages.push(inputs);
    };

    const logOriginal = console.log;
    const logs = <any[][]>[];
    const logReplacement = registerMessage.bind(null, logs);

    const warnOriginal = console.warn;
    const warnings = <any[][]>[];
    const warnReplacement = registerMessage.bind(null, warnings);

    const errorOriginal = console.error;
    const errors = <any[][]>[];
    const errorReplacement = registerMessage.bind(null, errors);

    test({
        subject: logCustomError,
        execute: function basicCustomError() {
            const wantedError = ToolKid.dataTypes.error.createCustomError("custom1", 1, 1);
            console.error = errorReplacement;
            const error = logCustomError("custom1", 1);
            console.error = errorOriginal;
            assert({
                "CONFIG": {
                    toleranceDepth: 3
                },
                "returned error": [error, wantedError],
                "logged error": {
                    value: errors,
                    shouldBe: [
                        [colors.red + ">>  " + wantedError.message + colors.white, {
                            origin: wantedError.origin,
                            details: wantedError.details
                        }],
                    ],
                }
            });
        },
        callback: function () {
            errors.length = 0;
        }
    })

    test({
        subject: disableLogs,
        execute: function disablingLogs() {
            warnings.length = 0;
            console.warn = warnReplacement;
            disableLogs(2);
            console.warn(1);
            console.warn(2);
            console.warn(3);
            console.warn = warnOriginal;
            assert({
                "blocked warnings": {
                    value: warnings,
                    shouldBe: [[3]],
                    toleranceDepth: 2,
                }
            });
        },
    }, {
        subject: disableLogs,
        execute: function reenablingLogs() {
            warnings.length = 0;
            console.warn = warnReplacement;
            disableLogs(100);
            console.warn(1);
            disableLogs(false);
            console.warn(2);
            console.warn(3);
            console.warn = warnOriginal;
            assert({
                "reenabled warnings": {
                    value: warnings,
                    shouldBe: [[2], [3]],
                    toleranceDepth: 2,
                },
            });
        },
        callback: function () {
            warnings.length = 0;
        }
    });

    test({
        subject: logError,
        execute: function basic() {
            console.error = errorReplacement;
            logError("string first", 1);
            logError(2, "number first");
            logError({
                error: new Error("error"),
                logStack: false,
            });
            console.error = errorOriginal;
            assert({
                "errors": {
                    value: errors,
                    shouldBe: [
                        [colors.red + ">>  string first" + colors.white, 1],
                        [
                            colors.red + ">>" + colors.white,
                            2, colors.red + "number first" + colors.white
                        ],
                        [
                            colors.red + ">>  error" + colors.white,
                            {}
                        ],
                    ],
                    toleranceDepth: 3
                }
            });
        },
    });

    test({
        subject: Terminal.logBasic,
        execute: function logBasic() {
            warnings.length = 0;
            console.log = logReplacement;
            Terminal.logBasic("basic", 1, [true]);
            console.log = logOriginal;
            assert({
                "warnings basic": {
                    value: logs,
                    shouldBe: [
                        [colors.grey + ">>  basic" + colors.white, 1, [true]]
                    ],
                    toleranceDepth: 3
                }
            });
        }
    });

    test({
        subject: Terminal.logImportant,
        execute: function logImportant() {
            warnings.length = 0;
            console.warn = warnReplacement;
            Terminal.logImportant("important", 2, [true]);
            console.warn = warnOriginal;
            assert({
                "warnings important": {
                    value: warnings,
                    shouldBe: [
                        [colors.cyan + ">>  important" + colors.white, 2, [true]]
                    ],
                    toleranceDepth: 3
                }
            });
        }
    });

    test({
        subject: Terminal.logWarning,
        execute: function logWarning() {
            warnings.length = 0;
            console.warn = warnReplacement;
            Terminal.logWarning("warning", 3, [true]);
            console.warn = warnOriginal;
            assert({
                "warnings": {
                    value: warnings,
                    shouldBe: [
                        [colors.orange + ">>  warning" + colors.white, 3, [true]]
                    ],
                    toleranceDepth: 3
                }
            });
        }
    });



    errors.length = 0;
    warnings.length = 0;
    console.error = errorOriginal;
    console.warn = warnOriginal;
})();