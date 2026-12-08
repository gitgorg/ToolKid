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
                }
            });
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
        }
    }, {
        subject: assert,
        assert: function complexTestPromise() {
            return {
                "regular": [10, 10],
                "test.assert simple": [Promise.resolve(20), 20],
                "test.assert complex": { value: Promise.resolve(30), shouldBe: 30 },
            }
        }
    }, {
        subject: assert,
        execute: async function simplePromiseFailures() {
            let condition = createCondition();
            assert(
                "assert 3 arguments", Promise.reject(1), 1
            ).then(condition.reject, condition.resolve);
            await condition;

            condition = createCondition();
            (<Promise<any>>assert({
                "assert 3 arguments": [Promise.reject(2), 2]
            })).then(condition.reject, condition.resolve);
            await condition;

            condition = createCondition();
            (<Promise<any>>assert({
                "assert 3 arguments": { value: Promise.reject(3), shouldBe: 3 }
            })).then(condition.reject, condition.resolve);
            await condition;
        }
    });
})();