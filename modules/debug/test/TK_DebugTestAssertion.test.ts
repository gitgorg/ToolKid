(function TK_DebugTest_test() {
    const Debug = ToolKid.debug;
    const { assert, createCondition, test } = Debug.test;



    test({
        subject: assert,
        execute: function simpleValues() {
            assert("short", 10, 10);
            assert({
                "short inside group": [10, 10],
                "long inside group": {
                    value: 10,
                    shouldBe: 10
                },
                "full config inside group": {
                    value: { a: { b: "c" }, d: true },
                    shouldBe: { a: { b: "c" } },
                    toleranceDepth: 2,
                    allowAdditions: true,
                },
                "catch failure inside group": {
                    value: { a: { b: "c" }, d: true },
                    shouldBe: { a: { b: "c" } },
                    catchFailure: function (error: any[]) {
                        assert({
                            "error is aray": [Array.isArray(error), true],
                            "error length": [error.length, 3],
                            "error[0] type": [typeof error[0], "string"],
                        })
                    }
                },
                "expect failure": {
                    value: function () { throw 1; },
                    shouldBe: Error,
                }
            });
            let thrownValue;
            try {
                assert("failure",
                    function () { throw 2; }, Error,
                    { shouldThrow: 3 }
                );
            } catch (error) {
                thrownValue = error;
            }
            if (thrownValue === undefined) {
                throw ["assert didn't throw on unexpected error value"];
            }
        }
    }, {
        subject: assert,
        execute: async function simpleStandalonePromises() {
            await assert(
                "assert 3 arguments", Promise.resolve(11), 11
            );
            await assert({
                "assert simple config": [Promise.resolve(22), 22]
            });
            await assert({
                "assert regular config": { value: Promise.resolve(33), shouldBe: 33 }
            });

            await assert(
                "expected fail short", Promise.reject(1), Error
            );
            await assert(
                "expected fail short with wanted value",
                Promise.reject(2), Error,
                { shouldThrow: 2 }
            );
        }
    }, {
        subject: assert,
        assert: function complexTestPromise() {
            return {
                "short": [10, 10],
                "promise": [Promise.resolve(20), 20],
                "long promise": { value: Promise.resolve(30), shouldBe: 30 },
            }
        }
    }, {
        subject: assert,
        execute: async function promiseFailures() {
            let condition = createCondition();
            await assert(
                "fail short unwanted value",
                Promise.reject(3), Error,
                { shouldThrow: "different error value" }
            ).then(condition.reject, condition.resolve);
            await condition;

            condition = createCondition();
            assert(
                "fail unwanted short", Promise.reject(1), 1
            ).then(condition.reject, condition.resolve);
            await condition;

            condition = createCondition();
            (<Promise<any>>assert({
                "fail unwanted": [Promise.reject(2), 2]
            })).then(condition.reject, condition.resolve);
            await condition;

            condition = createCondition();
            (<Promise<any>>assert({
                "fail unwanted long": { value: Promise.reject(3), shouldBe: 3 }
            })).then(condition.reject, condition.resolve);
            await condition;

            condition = createCondition();
            await (<Promise<any>>assert({
                "fail long unwanted value": {
                    value: Promise.reject(3),
                    shouldBe: Error,
                    shouldThrow: "different error value",
                }
            })).then(condition.reject, condition.resolve);
            await condition;
        }
    });
})();