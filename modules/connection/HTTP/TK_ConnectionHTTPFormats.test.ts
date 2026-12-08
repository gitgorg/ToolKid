(function TK_ConnectionHTTPtest() {
    const { readMediaType } = ToolKid.connection.HTTP;
    const { assert, test } = ToolKid.debug.test;

    test({
        subject: readMediaType,
        execute: function basicMediaType() {
            assert({
                "fileName": {
                    value: readMediaType("movie.wav"),
                    shouldBe: "audio/wave"
                },
                "complexPath":{
                    value: readMediaType("C://whatever/movie.png"),
                    shouldBe: "image/png"
                }
            });
        }
    },{
        subject: readMediaType,
        execute: function fail_mediaType() {
            assert({
                "unknown": {
                    value: readMediaType("notYetRegistered.wtf"),
                    shouldBe: undefined
                }
            });
        }
    });
})();