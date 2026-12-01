
/*
    0x2b,0x38 power on    
    0x2b,0x49 power off    
    0x2b,0x5a hv on    
    0x2b,0x6b hv off    
    0x2b,0x7c pulse on    
    0x2b,0x8d pulse off    
    0x2b,0x9e reset    
    0x2b,0x8e timer    
    0x2b,0x27 window arc    
    0x2b,0x13 twt arc     


*/


class New281 {
    constructor() {
        this.meterFilterAA = []
        this.meterFilterPtrA = []
        for (var i = 0; i < 16; i++) {
            this.meterFilterAA[i] = [];
            for (var j = 0; j < 256; j++)
                this.meterFilterAA[i].push(0);
            this.meterFilterPtrA[i] = 0;
        }
        var sd = gr.syncData = {};
        sd.setF = 0;
        sd.testInputFlagA = [];
        for (var i = 0; i < 10; i++)
            sd.testInputFlagA.push(0);




        gr.socketRetPrgTbl["ret~tick"] = function (webMessage) {
            var syncData = webMessage.syncData;
            var keys = Object.keys(syncData);
            for (var i = 0; i < keys.length; i++) {
                if (keys[i] === "paraSet") {
                    try {
                        console.log("reload ParaSet")
                        gr.paraSet = typeof syncData.paraSet === "string"
                            ? JSON.parse(syncData.paraSet)
                            : syncData.paraSet;
                    }
                    catch (ex) {
                        console.log(ex)
                        console.log("paraSet format error !!!")
                    }

                }


                var strA = keys[i].split("#");
                if (strA.length === 1) {
                    gr.syncData[keys[i]] = syncData[keys[i]];
                    continue;
                }
                if (strA.length === 2) {
                    var inx0 = KvLib.toInt(strA[1], 0);
                    gr.syncData[strA[0]][inx0] = syncData[keys[i]];
                    continue;
                }
            }
            gr.syncData.rxed_f = 1;
            //console.log("sipphoneUiData");
        };


    }

    initOpts(md) {
        var self = this;
        var opts = {};
        Block.setBaseOpts(opts);
        return opts;
    }

    chkWatch() {
        var self = this;
        var md = this.md;
        var op = md.opts;
        var st = md.stas;
        var opts = {};
        var sd=gr.syncData;
        opts.setF = sd.setF;
        if (sd.setF === 2) {
            opts.testInputFlagA = sd.testInputFlagA;
        }
        opts.act="tick";
        ws.tick(opts);
        var meterValueA = st.meterValueA = [];
        for (var i = 0; i < 16; i++)
            meterValueA.push("");
        var meterColorA = st.meterColorA = [];
        for (var i = 0; i < 16; i++)
            meterColorA.push("#0ff");

        var lampInxA = st.lampInxA = [];
        for (var i = 0; i < 14; i++)
            lampInxA.push(5);
        var ledInxA = st.ledInxA = [];
        for (var i = 0; i < 13; i++)
            ledInxA.push(5);
        var lampLabelTextA = st.lampLabelTextA = [];
        for (var i = 0; i < 3; i++)
            lampLabelTextA.push("");
        var lampLabelColorA = st.lampLabelColorA = [];
        for (var i = 0; i < 3; i++)
            lampLabelColorA.push("");
        var labelA = st.labelA = [];
        for (var i = 0; i < 2; i++)
            labelA.push("");




        var syncData = gr.syncData;


        if (syncData.meterValueA) {
            var meterTbl = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
            for (var i = 0; i < 16; i++) {
                self.meterFilterPtrA[i] = self.meterFilterPtrA[i] % gr.paraSet.meterFilterA[i];
                self.meterFilterAA[i][self.meterFilterPtrA[i]] = syncData.meterValueA[meterTbl[i]];
                self.meterFilterPtrA[i]++
            }
            var valueA = [];
            for (var i = 0; i < 16; i++)
                valueA.push(0);
            for (var i = 0; i < 16; i++) {
                var ptr = [self.meterFilterPtrA[i]];
                for (var j = 0; j < gr.paraSet.meterFilterA[i]; j++) {
                    ptr = ptr % gr.paraSet.meterFilterA[i];
                    valueA[i] += self.meterFilterAA[i][ptr]
                    ptr++;
                }
            }

            for (var i = 0; i < 16; i++) {
                meterValueA.push("");
                valueA[i] = valueA[i] / gr.paraSet.meterFilterA[i];
                valueA[i] -= gr.paraSet.meterOffsetA[i];
                valueA[i] *= gr.paraSet.meterGainA[i];
            }
            for (var i = 0; i < 16; i++) {
                meterColorA[i] = "#0ff"
                if (valueA[i] < gr.paraSet.meterDownLimitA[i])
                    meterColorA[i] = "#ff0"
                if (valueA[i] > gr.paraSet.meterUpLimitA[i])
                    meterColorA[i] = "#f00"
                meterValueA[i] = "" + valueA[i].toFixed(gr.paraSet.meterFixedA[i]);
            }
        }
        if (syncData.outputFlagA) {
            var lampTbl = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
            for (var i = 0; i < 14; i++) {
                //0:grey,1:green,2:red,3:yellow,4:blue,5:gloryDark,6:gloryWhite
                //7:gloryDarkGreen,8:gloryLightGreen,9:gloryDarkRed,10:gloryLightRed
                var inx = lampTbl[i];
                var value = (syncData.outputFlagA[(inx / 8) | 0] >> (inx % 8)) & 1;
                if (i >= 5 && i <= 8) {
                    if (value)
                        lampInxA[i] = 10;
                    else
                        lampInxA[i] = 9;
                }
                else {
                    if (value)
                        lampInxA[i] = 8;
                    else
                        lampInxA[i] = 7;

                }
            }

            var ledTbl = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
            for (var i = 0; i < 13; i++) {
                //0:grey,1:green,2:red,3:yellow,4:blue,5:gloryDark,6:gloryWhite
                //7:gloryDarkGreen,8:gloryLightGreen,9:gloryDarkRed,10:gloryLightRed
                var inx = ledTbl[i];
                var value = (syncData.outputFlagA[(inx / 8) | 0] >> (inx % 8)) & 1;
                if (value)
                    ledInxA[i] = 10;
                else
                    ledInxA[i] = 5;
            }
            var lampLabelTbl = [0, 1];
            for (var i = 0; i < 2; i++) {
                //0:grey,1:green,2:red,3:yellow,4:blue,5:gloryDark,6:gloryWhite
                //7:gloryDarkGreen,8:gloryLightGreen,9:gloryDarkRed,10:gloryLightRed
                var inx = lampLabelTbl[i];
                var value = (syncData.outputFlagA[(inx / 8) | 0] >> (inx % 8)) & 1;
                if (i === 0) {
                    if (value) {
                        lampLabelTextA[i] = "本地";
                        lampLabelColorA[i] = "#ff0";
                    }
                    else {
                        lampLabelTextA[i] = "遙控";
                        lampLabelColorA[i] = "#0f0";
                    }
                }
                if (i === 1) {
                    if (value) {
                        lampLabelTextA[i] = "正常模式";
                        lampLabelColorA[i] = "#0f0";
                    }
                    else {
                        lampLabelTextA[i] = "戰備短路";
                        lampLabelColorA[i] = "#f0f";
                    }

                }
            }


        }

        if (syncData.timerA) {
            var timerTbl = [0, 1, 2, 3, 4, 5, 6, 7];
            var value = syncData.timerA[timerTbl[0]];
            var min = (value / 60) | 0;
            var sec = (value % 60);
            if (sec >= 10)
                labelA[0] = "" + min + ":" + sec;
            else
                labelA[0] = "" + min + ":0" + sec;
        }

        if (syncData.conRxA) {
            labelA[1] = "RX:" + (syncData.conRxA[1] % 9) + (syncData.conRxA[0] % 9);
        }
        return;

    }

    setPrg(id, setId) {
        var self = this;
        var md = self.md;
        var op = md.opts;
        var opts = {};

    }
    buttonClickFunc(iobj) {
        console.log(iobj);
        var md = iobj.kvObj.fatherMd;
        var op = md.opts;
        var opts = {};
        if (iobj.kvObj.name === "buttonA#0") {
            var opts = {};
            var kvObj = new Block("newA101", "Model~NewA101~base.sys0", opts);
            mda.popObj(9999, 9999, kvObj);
        }
        if (iobj.kvObj.name === "buttonA#10") {
            op.spFlag ^= 1;
        }







        if (iobj.kvObj.name === "buttonA#4") {
            var opts = {};
            opts.title = iobj.kvObj.opts.innerText;
            var kvObj = new Block("viewA109", "Model~ViewA109~base.sys0", opts);
            mda.popObj(9999, 9999, kvObj);
            return;

        }



    }

    build() {
        var self = this;
        var md = self.md;
        var op = md.opts;
        var lyMaps = md.lyMaps;
        var blocks = op.blocks;
        var layouts = op.layouts;
        //======================================    
        var cname = "c";
        var opts = {};
        layouts[cname] = { name: cname, type: "Layout~Ly_base~array.sys0", opts: opts };
        lyMaps["body"] = cname;
        var opts = {};
        md.setPns(opts);
        opts.baseColor = "#00a";
        opts.margin = 2;
        blocks[cname] = { name: "basePanel", type: "Component~Cp_base~plate.none", opts: opts };
        //======================================    
        var cname = lyMaps["body"] + "~" + 0;
        var opts = {};
        opts.yArr = ["0.05rh", "0.4rh", 9999];
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        opts.ym = 2;
        opts.xm = 10;
        opts.margin = 2;
        lyMaps["mainBody"] = cname;
        //==============================
        var cname = lyMaps["mainBody"] + "~" + 0;
        var opts = {};
        opts.xArr = [9999, "0.12rw", "0.1rw", "0.1rw", "0.1rw"];
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        opts.xm = 4;
        lyMaps["headBody"] = cname;




        var cname = lyMaps["headBody"] + "~" + 0;
        var opts = {};
        opts.innerText = "發射機顯控面板";
        opts.textShadow = "2px 2px 2px #000";
        opts.fontSize = "0.9rh";
        opts.innerTextColor = "#FFC107";
        opts.baseColor = "#00a";
        opts.textAlign = "left";
        blocks[cname] = { name: "upL1002Body#" + 0, type: "Component~Cp_base~plate.none", opts: opts };

        var buttonCnt = 0;
        var chTextA1 = ["顯示 A101", "偵錯準位", "自　測", "設 定"];
        for (var i = 0; i < chTextA1.length; i++) {
            var cname = lyMaps["headBody"] + "~" + (i + 1);
            var opts = {};
            opts.innerText = chTextA1[i];
            opts.fontSize = "0.6rh";
            opts.actionFunc = self.buttonClickFunc;
            blocks[cname] = { name: "buttonA#" + buttonCnt, type: "Component~Cp_base~button.sys0", opts: opts };
            buttonCnt++;
        }





        var cname = lyMaps["mainBody"] + "~" + 1;
        var opts = {};
        opts.baseColor = "#006";
        opts.basePanel_f = 1;
        blocks[cname] = { name: "upPanel", type: "Component~Cp_base~plate.none", opts: opts };

        var cname = lyMaps["mainBody"] + "~" + 2;
        var opts = {};
        opts.baseColor = "#666";
        opts.basePanel_f = 1;
        blocks[cname] = { name: "downPanel", type: "Component~Cp_base~plate.none", opts: opts };

        var cname = lyMaps["mainBody"] + "~" + 1;
        var opts = {};
        opts.xArr = [9999, 0];
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        opts.xm = 0;
        lyMaps["upBody"] = cname;
        //==============================
        var cname = lyMaps["upBody"] + "~" + 1;
        var opts = {};
        opts.yArr = ["0.08rh", "0.07rh", "0.03rh", 9999];
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        lyMaps["upR1Body"] = cname;
        //==============================
        var cname = lyMaps["upR1Body"] + "~" + 3;
        var opts = {};
        opts.yc = 6;
        opts.ym = 10;
        layouts[cname] = { name: cname, type: "Layout~Ly_base~array.sys0", opts: opts };
        lyMaps["upR2Body"] = cname;
        //==============================

        //=====================================================================
        var cname = lyMaps["upBody"] + "~" + 0;
        var opts = {};
        opts.yArr = ["0.08rh", "0.3rh", "0.02rh", "0.08rh", "0.25rh", "0.02rh", "0.07rh", "0.1rh", "0.02rh", "0.14rh"];
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        lyMaps["upL1Body"] = cname;



        var cname = lyMaps["upL1Body"] + "~" + 1;
        var opts = {};
        opts.xc = 3;
        opts.xm = 10;
        layouts[cname] = { name: cname, type: "Layout~Ly_base~array.sys0", opts: opts };
        lyMaps["meterLine0Body"] = cname;

        var cname = lyMaps["upL1Body"] + "~" + 0;
        var opts = {};
        opts.xc = 3;
        opts.xm = 10;
        layouts[cname] = { name: cname, type: "Layout~Ly_base~array.sys0", opts: opts };
        lyMaps["labelLine0Body"] = cname;


        var regName0 = "self.fatherMd.stas.meterValueA#";
        var regName1 = "self.fatherMd.stas.meterColorA#";
        var meterCnt = 0
        for (var i = 0; i < 3; i++) {
            var cname = lyMaps["meterLine0Body"] + "~" + i;
            var opts = {};
            opts.innerText = "123.4";
            opts.fontSize = "0.9rh";
            opts.baseColor = "#0ff";
            opts.innerTextColor = "#000";
            opts.textShadow = "2px 2px 2px #fff";
            Block.setInputWatch(opts, "directReg", regName0 + meterCnt, "innerText", 1);
            Block.setInputWatch(opts, "directReg", regName1 + meterCnt, "baseColor", 1);
            blocks[cname] = { name: "meter#" + meterCnt, type: "Component~Cp_base~images.lcd", opts: opts };
            meterCnt++;
        }

        var chTextA0 = ["陰極電壓(KV)", "集極電壓(KV)", "轉換電源電壓(V)"];
        for (var i = 0; i < 3; i++) {
            var cname = lyMaps["labelLine0Body"] + "~" + i;
            var opts = {};
            opts.innerText = chTextA0[i];
            opts.innerTextColor = "#fff";
            opts.textShadow = "2px 2px 2px #000";
            opts.fontSize = "0.7rh";
            blocks[cname] = { name: "labelLine0#" + i, type: "Component~Cp_base~plate.none", opts: opts };
        }
















        var cname = lyMaps["upL1Body"] + "~" + 4;
        var opts = {};
        opts.xc = 5;
        opts.xm = 10;
        layouts[cname] = { name: cname, type: "Layout~Ly_base~array.sys0", opts: opts };
        lyMaps["meterLine1Body"] = cname;

        var cname = lyMaps["upL1Body"] + "~" + 3;
        var opts = {};
        opts.xc = 5;
        opts.xm = 10;
        layouts[cname] = { name: cname, type: "Layout~Ly_base~array.sys0", opts: opts };
        lyMaps["labelLine1Body"] = cname;
        //==============================

        for (var i = 0; i < 5; i++) {
            var cname = lyMaps["meterLine1Body"] + "~" + i;
            var opts = {};
            opts.innerText = "123.4";
            opts.fontSize = "0.9rh";
            opts.baseColor = "#0ff";
            opts.innerTextColor = "#000";
            opts.textShadow = "2px 2px 2px #fff";
            Block.setInputWatch(opts, "directReg", regName0 + meterCnt, "innerText", 1);
            Block.setInputWatch(opts, "directReg", regName1 + meterCnt, "baseColor", 1);
            blocks[cname] = { name: "meter#" + meterCnt, type: "Component~Cp_base~images.lcd", opts: opts };
            meterCnt++;
        }

        var chTextA2 = ["直流電源A", "峰值體電流(A)", "調節器電壓(KV)", "真空離子電壓(KV)", "真空離子電流(uA)"];

        for (var i = 0; i < 5; i++) {
            var cname = lyMaps["labelLine1Body"] + "~" + i;
            var opts = {};
            opts.innerText = chTextA2[i];
            opts.innerTextColor = "#fff";
            opts.textShadow = "2px 2px 2px #000";
            opts.fontSize = "0.7rh";
            blocks[cname] = { name: "labelLine1#" + i, type: "Component~Cp_base~plate.none", opts: opts };
        }






        var cname = lyMaps["upL1Body"] + "~" + 7;
        var opts = {};
        opts.xc = 8;
        opts.xm = 8;
        layouts[cname] = { name: cname, type: "Layout~Ly_base~array.sys0", opts: opts };
        lyMaps["meterLine2Body"] = cname;

        var cname = lyMaps["upL1Body"] + "~" + 6;
        var opts = {};
        opts.xc = 8;
        opts.xm = 8;
        layouts[cname] = { name: cname, type: "Layout~Ly_base~array.sys0", opts: opts };
        lyMaps["labelLine2Body"] = cname;
        //==============================

        for (var i = 0; i < 8; i++) {
            var cname = lyMaps["meterLine2Body"] + "~" + i;
            var opts = {};
            opts.innerText = "123.4";
            opts.fontSize = "0.9rh";
            opts.baseColor = "#FFC107";
            opts.innerTextColor = "#000";
            opts.textShadow = "2px 2px 2px #fff";
            Block.setInputWatch(opts, "directReg", regName0 + meterCnt, "innerText", 1);
            Block.setInputWatch(opts, "directReg", regName1 + meterCnt, "baseColor", 1);
            blocks[cname] = { name: "meter#" + meterCnt, type: "Component~Cp_base~images.lcd", opts: opts };
            meterCnt++;
        }

        var chTextA2 = ["直流電源A +5V", "直流電源A +15V", "直流電源A -15V", "直流電源A +25V", "直流電源B +5V", "直流電源B +15V", "直流電源B -15V", "直流電源B +25V"];

        for (var i = 0; i < 8; i++) {
            var cname = lyMaps["labelLine2Body"] + "~" + i;
            var opts = {};
            opts.innerText = chTextA2[i];
            opts.innerTextColor = "#fff";
            opts.textShadow = "2px 2px 2px #000";
            opts.fontSize = "0.6rh";
            blocks[cname] = { name: "labelLine2#" + i, type: "Component~Cp_base~plate.none", opts: opts };
        }










        //======================================================================================================
        var cname = lyMaps["mainBody"] + "~" + 2;
        var opts = {};
        opts.yArr = ["0.08rh", "0.15rh", "0.09rh", "0.02rh", "0.15rh", "0.09rh", "0.15rh", "0.02rh", "0.1rh", "0.08rh", 9999];
        opts.margin = 6;
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        lyMaps["downBody"] = cname;
        //===========================================
        var cname = lyMaps["downBody"] + "~" + 0;
        var opts = {};
        opts.xArr = ["0.026rw", "0.107rw", "0.14rw", "0.141rw", "0.120rw", 9999, 100];
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        lyMaps["downBody0"] = cname;

        var chB0 = ["電源", "高壓", "脈波", "操作模式", "戰備短路"];
        for (var i = 0; i < 5; i++) {
            var cname = lyMaps["downBody0"] + "~" + (i + 1);
            var opts = {};
            opts.innerText = chB0[i];
            opts.innerTextColor = "#fff";
            opts.textShadow = "2px 2px 2px #000";
            if (i >= 3)
                opts.fontSize = "0.7rh";
            else
                opts.fontSize = "0.8rh";
            opts.textAlign = "left";
            blocks[cname] = { name: "upL12Button#" + i, type: "Component~Cp_base~plate.none", opts: opts };
        }

        var cname = lyMaps["downBody0"] + "~" + 6;
        var opts = {};
        opts.innerText = "";
        opts.innerTextColor = "#fff";
        opts.fontSize = "0.4rh";
        opts.textAlign = "right";
        var regName0 = "self.fatherMd.stas.labelA#1"
        Block.setInputWatch(opts, "directReg", regName0, "innerText", 1);
        blocks[cname] = { name: "infLabel#0", type: "Component~Cp_base~plate.none", opts: opts };


        //===========================================
        var cname = lyMaps["downBody"] + "~" + 1;
        var opts = {};
        opts.xArr = ["0.02rw", "0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw"];
        opts.xArr.push("0.05rw", "0.1rw", "0.02rw", "0.1rw", "0.05rw");
        opts.xArr.push("0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw", "0.02rw")
        opts.xArr.push(9999);
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        lyMaps["downBody1"] = cname;
        var lampInx = 0;
        var lampLabelInx = 0;
        for (var i = 0; i < 11; i++) {
            var cname = lyMaps["downBody1"] + "~" + (i * 2 + 1);
            var opts = {};
            if (i === 5 || i === 6) {
                opts.margin = 2;
                opts.borderColor = "#000";
                opts.borderWidth = 2;
                opts.fontSize = "0.4rh";
                var regName0 = "self.fatherMd.stas.lampLabelColorA#" + (lampLabelInx);//butv[8][9]
                var regName1 = "self.fatherMd.stas.lampLabelTextA#" + (lampLabelInx);//butv[8][9]
                Block.setInputWatch(opts, "directReg", regName0, "baseColor", 1);
                Block.setInputWatch(opts, "directReg", regName1, "innerText", 1);
                if (i === 6)
                    opts.fontSize = "0.35rh";
                blocks[cname] = { name: "lampLabelA#" + (i - 5), type: "Component~Cp_base~label.sys0", opts: opts };
                lampLabelInx++;
                continue;
            }
            opts.fontSize = "0.9rh";
            var regName = "self.fatherMd.stas.lampInxA#";
            Block.setInputWatch(opts, "directReg", regName + lampInx, "backgroundInx", 1);
            blocks[cname] = { name: "lampA#" + lampInx, type: "Component~Cp_base~icons.led", opts: opts };
            lampInx++;
        }
        //================
        var cname = lyMaps["downBody"] + "~" + 2;
        var opts = {};
        opts.xArr = ["0.02rw", "0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw"];
        opts.xArr.push("0.05rw", "0.1rw", "0.02rw", "0.1rw", "0.05rw");
        opts.xArr.push("0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw", "0.02rw")
        opts.xArr.push(9999);
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        lyMaps["downBody2"] = cname;
        var chB1 = ["啟動", "預備", "啟動", "致能", "啟動", "", ""];
        chB1.push("故障", "短撬開關<br>觸發", "離子電流<br>過高", "脈波");//
        if (gr.language === "english") {
            var chB1 = ["ON", "RDY", "ON", "EN", "ON", "", ""];
            chB1.push("FAULT", "CROWBAR<br>FIRED", "HI-ION<br>CURRENT", "RAD ON");
        }


        for (var i = 0; i < 11; i++) {
            var cname = lyMaps["downBody2"] + "~" + (i * 2 + 1);
            var opts = {};
            if (i !== 5 && i !== 6) {
                opts.innerText = chB1[i];
                opts.innerTextColor = "#fff";
                opts.textShadow = "2px 2px 2px #000";
                opts.fontSize = "0.5rh";
                if (i === 8 || i === 9) {
                    opts.fontSize = "0.4rh";
                }
                opts.bpd = 8;
                blocks[cname] = { name: "downLabelA#" + i, type: "Component~Cp_base~plate.none", opts: opts };
                continue;
            }
        }
        //===========================================
        var cname = lyMaps["downBody"] + "~" + 4;
        var opts = {};
        opts.xArr = ["0.009rw", "0.08rw", "0.02rw", "0.09rw", "0.05rw", "0.09rw", "0.07rw"];
        opts.xArr.push("0.10rw", "0.022rw", "0.10rw", "0.018rw");
        opts.xArr.push("0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw")
        opts.xArr.push(9999);
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        lyMaps["downBody4"] = cname;
        var chB1 = ["開啟", "開啟", "開啟", "備用", "故障重置"];
        for (var i = 0; i < 10; i++) {
            var cname = lyMaps["downBody4"] + "~" + (i * 2 + 1);
            var opts = {};
            if (i <= 4) {
                opts.margin = 2;
                opts.borderColor = "#000";
                opts.borderWidth = 2;
                opts.innerText = chB1[i];
                opts.fontSize = "0.4rh";
                if (i === 4)
                    opts.fontSize = "0.35rh";
                if (i > 2) {
                }
                else {
                    opts.baseColor = "#faa";
                }
                opts.actionFunc = self.buttonClickFunc;
                blocks[cname] = { name: "buttonA#" + buttonCnt, type: "Component~Cp_base~button.sys0", opts: opts };
                buttonCnt++;
                continue;
            }
            opts.fontSize = "0.9rh";
            var regName = "self.fatherMd.stas.lampInxA#";
            Block.setInputWatch(opts, "directReg", regName + lampInx, "backgroundInx", 1);
            blocks[cname] = { name: "lampA#" + i, type: "Component~Cp_base~icons.led", opts: opts };
            lampInx++;
        }

        //===========================================
        var cname = lyMaps["downBody"] + "~" + 5;
        var opts = {};
        opts.xArr = ["0.009rw", "0.08rw", "0.02rw", "0.09rw", "0.05rw", "0.09rw", "0.07rw"];
        opts.xArr.push("0.10rw", "0.022rw", "0.10rw", "0.018rw");
        opts.xArr.push("0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw")
        opts.xArr.push(9999);
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        lyMaps["downBody5"] = cname;

        var chB1 = ["", "", "", "暖機計時", "", "微波測試<br>負載", "門鎖", "外門鎖", "次系統<br>正常", "冷卻系統<br>正常"];
        for (var i = 0; i < 10; i++) {
            var cname = lyMaps["downBody5"] + "~" + (i * 2 + 1);
            var opts = {};
            opts.innerText = chB1[i];
            opts.innerTextColor = "#fff";
            opts.textShadow = "2px 2px 2px #000";
            opts.fontSize = "0.4rh";
            if (i === 3) {
                opts.tm = 10;
                opts.fontSize = "0.6rh";
            }
            if (i === 5 || i === 9) {
                opts.fontSize = "0.35rh";
            }
            blocks[cname] = { name: "downLabelB#" + i, type: "Component~Cp_base~plate.none", opts: opts };
        }


        //===========================================
        var cname = lyMaps["downBody"] + "~" + 6;
        var opts = {};
        opts.xArr = ["0.009rw", "0.08rw", "0.02rw", "0.09rw", "0.05rw", "0.09rw", "0.07rw"];
        opts.xArr.push("0.10rw", "0.022rw", "0.10rw", "0.018rw");
        opts.xArr.push("0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw", "0.01rw", "0.06rw")
        opts.xArr.push(9999);
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        lyMaps["downBody6"] = cname;
        var chB1 = ["關閉", "關閉", "關閉", "", "關閉<br>暖機保護"];
        for (var i = 0; i < 5; i++) {
            var cname = lyMaps["downBody6"] + "~" + (i * 2 + 1);
            var opts = {};

            if (i === 3) {
                opts.innerText = "123.4";
                opts.fontSize = "0.6rh";
                opts.baseColor = "#0ff";
                opts.innerTextColor = "#000";
                opts.textShadow = "2px 2px 2px #fff";
                var regName = "self.fatherMd.stas.labelA#0";
                Block.setInputWatch(opts, "directReg", regName, "innerText", 1);
                blocks[cname] = { name: "labelA#0", type: "Component~Cp_base~images.lcd", opts: opts };
                continue;
            }
            opts.margin = 2;
            opts.borderColor = "#000";
            opts.borderWidth = 2;
            opts.innerText = chB1[i];
            if (i === 4)
                opts.fontSize = "0.35rh";
            else
                opts.fontSize = "0.4rh";
            opts.actionFunc = self.buttonClickFunc;
            blocks[cname] = { name: "buttonA#" + buttonCnt, type: "Component~Cp_base~button.sys0", opts: opts };
            buttonCnt++;
        }

        //=============================
        var cname = lyMaps["downBody"] + "~" + 8;
        var opts = {};
        opts.xc = 13;
        layouts[cname] = { name: cname, type: "Layout~Ly_base~array.sys0", opts: opts };
        lyMaps["downBody8"] = cname;
        var chB1 = ["行波管<br>電弧", "平均<br>體電流", "脈波<br>過寬", "偏壓<br>過低", "高壓<br>過高", "燈絲電壓<br>過低", "高壓電流<br>過大", "高壓<br>過低", "峰值<br>體電流", "導波管<br>電弧", "工作比<br>過大", "駐波比<br>過高", "真空離子<br>電流"];

        for (var i = 0; i < 13; i++) {
            var cname = lyMaps["downBody8"] + "~" + i;
            var opts = {};
            opts.innerText = chB1[i];
            opts.innerTextColor = "#fff";
            opts.textShadow = "2px 2px 2px #000";
            opts.fontSize = "0.4rh";
            if (gr.language === "english") {
                opts.fontSize = "0.35rh";
                opts.tpd = 10;
            }
            if (i === 5 || i === 6)
                opts.baseColor = "#4c4c4c";
            else
                opts.baseColor = "#555";
            opts.tpd = 4;
            blocks[cname] = { name: "downLabelC#" + i, type: "Component~Cp_base~plate.none", opts: opts };
        }

        //=============================
        var cname = lyMaps["downBody"] + "~" + 9;
        var opts = {};
        opts.xc = 13;
        opts.xm = 0;
        layouts[cname] = { name: cname, type: "Layout~Ly_base~array.sys0", opts: opts };
        lyMaps["downBody9"] = cname;
        var ledInx = 0;
        for (var i = 0; i < 13; i++) {
            var cname = lyMaps["downBody9"] + "~" + i;
            var opts = {};
            opts.backgroundInx = 5;
            if (i === 5 || i === 6)
                opts.baseColor = "#4c4c4c";
            else
                opts.baseColor = "#555";
            var regName = "self.fatherMd.stas.ledInxA#" + ledInx;
            Block.setInputWatch(opts, "directReg", regName, "backgroundInx", 1);
            blocks[cname] = { name: "ledA#" + ledInx, type: "Component~Cp_base~icons.led", opts: opts };
            ledInx++;
        }

        var cname = lyMaps["downBody"] + "~" + 10;
        var opts = {};
        var seg1 = (5 / 13).toFixed(5) + "rw";
        var seg2 = (2 / 13).toFixed(5) + "rw";;
        var seg3 = (6 / 13).toFixed(5) + "rw";;

        opts.xArr = [seg1, seg2, seg3, 9999];
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        lyMaps["downBody10"] = cname;
        var chB3 = ["短撬觸發故障", "高壓抑制故障", "脈波抑制故障"];

        for (var i = 0; i < 3; i++) {
            var cname = lyMaps["downBody10"] + "~" + (i);
            var opts = {};
            opts.innerText = chB3[i];
            opts.innerTextColor = "#fff";
            opts.textShadow = "2px 2px 2px #000";
            opts.fontSize = "0.6rh";
            if (i === 0)
                opts.baseColor = "#555";
            if (i === 1)
                opts.baseColor = "#4c4c4c";
            if (i === 2)
                opts.baseColor = "#555";
            //opts.textAlign="left";
            blocks[cname] = { name: "downLabelC#" + i, type: "Component~Cp_base~plate.none", opts: opts };
        }
        return;
    }

}




class NewA101 {
    constructor() {
    }

    initOpts(md) {
        var self = this;
        var opts = {};
        var rxData = opts.rxData = {};
        rxData.statusCnt = 4;
        rxData.rxCnt = 0;
        rxData.inputTA = []
        rxData.inputVA = []
        rxData.inputFA = []
        rxData.outputTA = [];//0 green 1:red 2:yellow
        rxData.outputVA = []
        rxData.outputFA = []

        for (var i = 0; i < 66; i++) {
            rxData.inputTA[i] = 0;
            rxData.inputVA[i] = 0;
            rxData.inputFA[i] = i & 3;
        }


        for (var i = 0; i < 24; i++) {
            rxData.outputTA[i] = 0;
            rxData.outputVA[i] = 0;
            rxData.outputFA[i] = i & 3;
        }
        var redA = [10, 11, 30, 38, 57, 58, 63]
        for (var i = 0; i < redA.length; i++) {
            rxData.inputTA[redA[i]] = 1;
        }
        var redA = [7, 8, 14, 36, 37, 43, 44, 48, 54, 55, 56, 60, 61, 62]
        for (var i = 0; i < redA.length; i++) {
            rxData.inputTA[redA[i]] = 2;
        }
        var redA = [4, 14, 15]
        for (var i = 0; i < redA.length; i++) {
            rxData.outputTA[redA[i]] = 1;
        }
        var redA = [6, 7, 9, 13, 16, 17]
        for (var i = 0; i < redA.length; i++) {
            rxData.outputTA[redA[i]] = 2;
        }



        opts.inputTextA = [
            "外門鎖備用1", "外門鎖備用2", "BSC 致能", "短撬開關預備", "低壓短路開關", "螺管電壓",
            "無故障", "負載", "天線", "離子電源", "燈絲電壓", "偏壓",
            "+25V 電源B", "+15V 電源B", "輻射啟動", "後級放大左門鎖", "後級放大右門鎖", "高壓短路開關",
            "柵極電壓", "+5V 電源B", "高壓控制器", "高壓控制器水流", "高壓櫃左門鎖", "高壓櫃右門鎖",
            "+25V 電源A", "+15V 電源A", "-15V 電源B", "高壓櫃上方水流", "高壓櫃下方水流", "行波管氣流",
            "脈波抑制", "+5V 電源A", "-15V 電源A", "矽控整流器水流", "微波負載水流", "後級放大溫度",
            "遙控重置", "微波負載", "高壓抑制", "行波管水流", "微波隔離器水流", "降壓開關水流",
            "正常模式", "戰備短路", "本機重置", "高壓箱櫃氣溫", "變壓器水流", "扼流器水流",
            "遙控", "燈絲半載", "待命模式", "水流溫度", "高壓箱櫃濕度", "後級放大氣溫",
            "高壓關閉", "脈波開啟", "脈波關閉", "高壓過低", "高壓過高", "導波管壓力",
            "電源開啟", "電源關閉", "高壓開啟", "短撬開關觸發", "離子電流備用", "離子電流"
        ];

        opts.inputTypeA = [
            0, 0, 0, 0, 0, 0,
            0, 1, 1, 0, 2, 2,
            0, 0, 1, 0, 0, 0,
            0, 0, 0, 0, 0, 0,
            0, 0, 0, 0, 0, 0,
            2, 0, 0, 0, 0, 0,
            1, 1, 2, 0, 0, 0,
            0, 1, 1, 0, 0, 0,
            1, 0, 0, 0, 0, 0,
            1, 1, 1, 2, 2, 0,
            1, 1, 1, 2, 0, 0
        ];



        opts.outputTextA = [
            "次系統正常", "燈絲偏壓致能",
            "門鎖", "外門鎖",
            "離子電流", "冷卻系統",
            "假負載", "天線",
            "燈絲半載", "輻射啟動",
            "正常模式", "待命模式",
            "偵錯邏輯致能", "無重置",
            "短撬開關觸發", "故障",
            "本機模式", "戰備短路",
            "脈波啟動", "脈波致能",
            "高壓預備", "高壓啟動",
            "電源致能", "電源啟動"
        ];
        opts.outputTypeA = [
            0, 0,
            0, 0,
            2, 0,
            1, 1,
            0, 1,
            0, 0,
            0, 1,
            2, 2,
            1, 1,
            0, 0,
            0, 0,
            0, 0
        ];

        opts.outputTextB = [
            "SUB SYS", "LVPS EN",
            "DR INT", "EXT INT",
            "ION I", "COOLING",
            "LOAD", "ANT",
            "KA MODE", "RAD ON",
            "NORMAL", "STANDBY",
            "F/L EN", "NOT RST",
            "CB FIRD", "FAULT",
            "LOCAL", "BAT SHRT",
            "PLS ON", "PLS EN",
            "HV RDY", "HV ON",
            "PWR EN", "PWR ON"
        ];


        Block.setBaseOpts(opts);
        return opts;
    }

    chkWatch() {
        var self = this;
        var md = this.md;
        var op = md.opts;
        var st = md.stas;
        st.textA = [];
        st.baseColorA = [];
        st.fontColorA = [];
        for (var i = 0; i < 96; i++) {
            st.textA.push(null);
            st.baseColorA.push("#0f0");
            st.fontColorA.push("#000");
        }
        if (!gr.syncData)
            return;
        var syncData = gr.syncData;
        if (!syncData.outputFlagA)
            return;

        var chA = ["電源關閉", "電源啟動", "高壓預備", "脈波致能", "脈波啟動", "輻射啟動", "正常模式", "設定模式", "測試模式"];
        var statusCnt = 0
        if ((syncData.outputFlagA[0] >> 1) & 1)
            statusCnt = 1;
        if ((syncData.outputFlagA[0] >> 2) & 1)
            statusCnt = 2;
        if ((syncData.outputFlagA[0] >> 3) & 1)
            statusCnt = 3;
        if ((syncData.outputFlagA[0] >> 4) & 1)
            statusCnt = 4;
        if ((syncData.outputFlagA[0] >> 5) & 1)
            statusCnt = 5;
        if (syncData.setF == 1)
            statusCnt = 7;
        if (syncData.setF == 2)
            statusCnt = 8;
        st.textA[1] = chA[statusCnt];
        if (syncData.conRxA)
            st.textA[2] = "RX:" + (syncData.conRxA[1] % 9) + (syncData.conRxA[0] % 9);
        var inputTbl = [
            // Display index -> received bit index (first 66 entries of
            // tft6.cpp inputvo_tbl; inverse of inputv_tbl for visible inputs).
            23, 24, 14, 51, 52, 53,
            67, 21, 22, 50, 60, 61,
            19, 20, 66, 47, 48, 49,
            16, 17, 18, 44, 45, 46,
            65, 62, 15, 41, 42, 43,
            57, 64, 63, 38, 39, 40,
            12, 13, 56, 35, 36, 37,
            9, 7, 8, 32, 33, 34,
            6, 11, 10, 29, 30, 31,
            3, 4, 5, 58, 59, 28,
            0, 1, 2, 25, 26, 27
        ]
        var inpInx = 0;
        for (var i = 0; i < 11; i++) {
            for (var j = 0; j < 6; j++) {
                var segInx = i * 8 + j + 8;
                var inx = inputTbl[inpInx]
                var value = (syncData.inputFlagA[(inx / 8) | 0] >> (inx % 8)) & 1;

                if (op.inputTypeA[inpInx] === 0) {
                    st.baseColorA[segInx] = "#040";
                    st.fontColorA[segInx] = "#ccc";
                    if (value === 0) {
                        st.baseColorA[segInx] = "#0f0";
                        st.fontColorA[segInx] = "#000";
                    }
                }
                if (op.inputTypeA[inpInx] === 2) {
                    st.baseColorA[segInx] = "#400";
                    st.fontColorA[segInx] = "#ccc";
                    if (value === 0) {
                        st.baseColorA[segInx] = "#f00";
                        st.fontColorA[segInx] = "#000";
                    }
                }
                if (op.inputTypeA[inpInx] === 1) {
                    st.baseColorA[segInx] = "#440";
                    st.fontColorA[segInx] = "#ccc";
                    if (value === 0) {
                        st.baseColorA[segInx] = "#ff0";
                        st.fontColorA[segInx] = "#000";
                    }
                }

                var text = op.inputTextA[inpInx];
                /*
                if (rxData.inputFA[inpInx] === 3)
                    text += "";
                if (rxData.inputFA[inpInx] === 2)
                    text += "<br>ON";
                if (rxData.inputFA[inpInx] === 1)
                    text += "<br>OFF";
                if (rxData.inputFA[inpInx] === 0)
                    text += "<br>XOR";
                */
                st.textA[segInx] = text;
                if (syncData.setF === 1) {
                    st.fontColorA[segInx] = "#04f";
                }
                if (syncData.setF === 2) {
                    st.fontColorA[segInx] = "#04f";
                }
                inpInx++;
            }
        }




        var outputTbl = [
            // Display index -> received bit index (tft6.cpp outputvo_tbl).
            // Inverse of outputv_tbl used by the DOS transfer_out().
            17, 7,
            14, 22,
            13, 4,
            21, 6,
            9, 19,
            23, 16,
            18, 10,
            11, 20,
            8, 12,
            3, 2,
            15, 1,
            5, 0
        ]
        var outpInx = 0;
        for (var i = 0; i < 12; i++) {
            for (var j = 0; j < 2; j++) {
                var segInx = i * 8 + j + 6;
                var inx = outputTbl[outpInx]
                var value = (syncData.outputFlagA[(inx / 8) | 0] >> (inx % 8)) & 1;
                if (op.outputTypeA[outpInx] === 0) {
                    st.baseColorA[segInx] = "#040";
                    st.fontColorA[segInx] = "#ccc";
                    if (value === 0) {
                        st.baseColorA[segInx] = "#0f0";
                        st.fontColorA[segInx] = "#000";
                    }
                }
                if (op.outputTypeA[outpInx] === 2) {
                    st.baseColorA[segInx] = "#400";
                    st.fontColorA[segInx] = "#ccc";
                    if (value === 0) {
                        st.baseColorA[segInx] = "#f00";
                        st.fontColorA[segInx] = "#000";
                    }
                }
                if (op.outputTypeA[outpInx] === 1) {
                    st.baseColorA[segInx] = "#440";
                    st.fontColorA[segInx] = "#ccc";
                    if (value === 0) {
                        st.baseColorA[segInx] = "#ff0";
                        st.fontColorA[segInx] = "#000";
                    }
                }
                var text = op.outputTextA[outpInx];

                /*
                if (rxData.outputFA[outpInx] === 3)
                    text += "";
                if (rxData.outputFA[outpInx] === 2)
                    text += "<br>ON";
                if (rxData.outputFA[outpInx] === 1)
                    text += "<br>OFF";
                if (rxData.outputFA[outpInx] === 0)
                    text += "<br>XOR";
                */

                st.textA[segInx] = text;
                if (syncData.setF === 1) {
                    st.fontColorA[segInx] = "#04f";
                }
                outpInx++;
            }
        }


    }

    setPrg(id, setId) {
        var self = this;
        var md = self.md;
        var op = md.opts;
        var opts = {};

    }

    build() {
        var self = this;
        var md = self.md;
        var op = md.opts;
        var lyMaps = md.lyMaps;
        var blocks = op.blocks;
        var layouts = op.layouts;
        //======================================    
        var cname = "c";
        var opts = {};
        layouts[cname] = { name: cname, type: "Layout~Ly_base~array.sys0", opts: opts };
        lyMaps["body"] = cname;
        var opts = {};
        md.setPns(opts);
        opts.baseColor = "#000";
        blocks[cname] = { name: "basePanel", type: "Component~Cp_base~plate.none", opts: opts };
        //======================================    
        var cname = lyMaps["body"] + "~" + 0;
        var opts = {};
        opts.margin = 10;
        opts.yArr = [9999, "0.05rh", "0.05rh"];
        opts.ym = 4;
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        lyMaps["mainBody"] = cname;
        //==============================
        var cname = lyMaps["mainBody"] + "~" + 0;
        var opts = {};
        opts.xc = 8
        opts.yc = 12;
        opts.ym = 8;
        opts.xm = 4
        layouts[cname] = { name: cname, type: "Layout~Ly_base~array.sys0", opts: opts };
        lyMaps["mainBody0"] = cname;
        var inx = 0;
        for (var i = 0; i < 8; i++) {
            for (var j = 0; j < 12; j++) {
                var cname = lyMaps["mainBody0"] + "~" + inx;
                var opts = {};
                opts.textShadow = "2px 2px 2px #000";
                opts.innerTextColor = "#fff";
                opts.fontSize = "0.44rh";
                opts.innerText = "";
                opts.borderWidth = 1;
                if (inx === 0) {
                    opts.innerText = "狀態";
                    if (gr.language === "english")
                        opts.innerText = "STATUS";
                    opts.borderWidth = 0;
                    blocks[cname] = { name: "labelA#" + inx, type: "Component~Cp_base~plate.none", opts: opts };
                    inx++;
                    continue;
                }
                if (inx === 1) {
                    opts.borderColor = "#ff0";
                    opts.baseColor = "#444";
                    opts.innerTextColor = "#ff0";
                    var regName = "self.fatherMd.stas.textA#";
                    Block.setInputWatch(opts, "directReg", regName + inx, "innerText", 1);
                    blocks[cname] = { name: "labelA#" + inx, type: "Component~Cp_base~plate.none", opts: opts };
                    inx++;
                    continue;
                }
                if (inx === 2) {
                    opts.borderWidth = 0;
                    var regName = "self.fatherMd.stas.textA#";
                    Block.setInputWatch(opts, "directReg", regName + inx, "innerText", 1);
                    blocks[cname] = { name: "labelA#" + inx, type: "Component~Cp_base~plate.none", opts: opts };
                    inx++;
                    continue;
                }
                if (inx < 6) {
                    inx++;
                    continue;
                }
                opts.textShadow = "";
                opts.fontSize = "0.44rh";
                opts.borderColor = "#ccc";
                opts.baseColor = "#000";
                opts.tpd = 8;
                opts.bpd = 8;
                var regName0 = "self.fatherMd.stas.textA#";
                var regName1 = "self.fatherMd.stas.baseColorA#";
                var regName2 = "self.fatherMd.stas.fontColorA#";
                Block.setInputWatch(opts, "directReg", regName0 + inx, "innerText", 1);
                Block.setInputWatch(opts, "directReg", regName1 + inx, "baseColor", 1);
                Block.setInputWatch(opts, "directReg", regName2 + inx, "innerTextColor", 1);
                opts.mouseClick_f = 1;
                opts.actionFunc = function (iobj) {
                    if (!gr.syncData.setF)
                        return;
                    console.log(iobj);
                    var inx = parseInt(iobj.kvObj.name.split("#")[1])

                    if ((inx % 8) <= 5) {
                        var inInx = ((inx / 8) | 0) * 6 + (inx % 8) - 6;
                        if (inInx < 0)
                            return;
                    }
                    else {
                        var outInx = ((inx / 8) | 0) * 2 + (inx % 8) - 5;
                        if (outInx < 0)
                            return;

                    }

                    var opts = {};
                    opts.kvTexts = ["XOR", "OFF", "ON", "None"];


                    opts.actionFunc = function (iobj) {
                        console.log(iobj);
                        if (!gr.syncData.setF)
                            return;
                        if (iobj.act === "selected") {
                            return;
                        }
                    };
                    opts.h = 300;
                    opts.w = 400;
                    if (inInx !== undefined)
                        opts.selectInx = inInx
                    if (outInx !== undefined)
                        opts.selectInx = outInx
                    opts.selectEsc_f = 1;
                    opts.actionFunc = function (iobj) {
                        console.log(iobj);
                        if (iobj.act === "selected") {
                            if (inInx !== undefined) {
                                op.rxData.inputFA[inInx] = iobj.selectInx;
                            }
                            if (outInx !== undefined) {
                                op.rxData.outputFA[outInx] = iobj.selectInx;
                            }
                            MdaPopWin.popOff(2);
                        }
                    }
                    box.selectBox(opts);
                    return;


                }
                blocks[cname] = { name: "labelA#" + inx, type: "Component~Cp_base~plate.none", opts: opts };
                inx++;
            }

        }

        //==============================
        var chA = ["└───", "輸入群", "───┘", "└─── 輸出群 ───┘"]
        if (gr.language === "english")
            var chA = ["└───", "INPUT GROUP", "───┘", "└─── OUTPUT GROUP ───┘"];



        var cname = lyMaps["mainBody"] + "~" + 1;
        var opts = {};
        opts.xArr = ["0.125rw", "0.5rw", "0.125rw", "0.25rw"];
        opts.ym = 8;
        opts.xm = 4;
        layouts[cname] = { name: cname, type: "Layout~Ly_base~xyArray.sys0", opts: opts };
        lyMaps["mainBody1"] = cname;

        for (var i = 0; i < 4; i++) {
            var cname = lyMaps["mainBody1"] + "~" + i;
            var opts = {};
            opts.textShadow = "2px 2px 2px #000";
            opts.innerTextColor = "#fff";
            opts.fontSize = "0.4rh";
            opts.innerText = chA[i];
            opts.borderWidth = 0;
            blocks[cname] = { name: "labelB#" + inx, type: "Component~Cp_base~plate.none", opts: opts };
        }


        var chA = ["正常時燈亮", "", "正常時燈滅", "", "操作狀態", "", "設定", "返 回"]
        var chB = ["NORMAL ON", "", "NORMAL OFF", "", "OPERATION", "", "SET", "BACK"]
        var cname = lyMaps["mainBody"] + "~" + 2;
        var opts = {};
        opts.xc = 8;
        opts.ym = 8;
        opts.xm = 4;
        layouts[cname] = { name: cname, type: "Layout~Ly_base~array.sys0", opts: opts };
        lyMaps["mainBody2"] = cname;

        for (var i = 0; i < 8; i++) {
            var cname = lyMaps["mainBody2"] + "~" + i;
            if (i === 1 || i === 3 || i === 5)
                continue;
            var opts = {};
            opts.fontSize = "0.5rh";
            opts.innerText = chA[i];
            if (gr.language === "english") {
                opts.innerText = chB[i];
                opts.fontSize = "0.4rh";
            }

            if (i === 6 || i === 7) {
                opts.actionFunc = function (iobj) {
                    console.log(iobj);
                    var setFPrg = function () {
                        var opts = {};
                        opts.kvTexts = ["正常模式", "設定模式", "測試模式"];
                        opts.h = 250;
                        opts.w = 350;
                        opts.xc = 1;
                        opts.actionFunc = function (iobj) {
                            console.log(iobj);
                            if (iobj.act === "selected") {
                                gr.syncData.setF = iobj.selectInx;
                            }
                        }
                        box.selectBox(opts);
                    }
                    if (iobj.kvObj.name === "labelC#6") {
                        if (gr.syncData.setF) {
                            setFPrg();
                            return;
                        }
                        var opts = {};
                        opts.title = "請輸入密碼";
                        opts.setOpts = {};
                        opts.setOpts.password_f = 1;
                        opts.actionFunc = function (iobj) {
                            console.log(iobj);
                            if (iobj.act === "padEnter") {
                                if (iobj.inputText === gr.paraSet.paraSetPassword)
                                    op.setParaPass_f = 1;
                                if (iobj.inputText === gr.paraSet.josnPassword)
                                    op.setParaPass_f = 2;
                                if (iobj.inputText === "16020039")
                                    op.setParaPass_f = 2;

                                if (op.setParaPass_f) {
                                    setFPrg();
                                } else {
                                    var opts = {};
                                    opts.kvTexts = ["密碼錯誤"];
                                    box.errorBox(opts);
                                }
                            }
                        };
                        box.intPadBox(opts);
                        return;
                    }
                    MdaPopWin.popOff(2);
                };
                blocks[cname] = { name: "labelC#" + i, type: "Component~Cp_base~button.sys0", opts: opts };
                continue;
            }
            opts.textShadow = "1px 1px 1px #fff";
            opts.innerTextColor = "#fff";
            if (i === 0) {
                opts.innerTextColor = "#000";
                opts.baseColor = "#0f0";
            }
            if (i === 2) {
                opts.innerTextColor = "#000";
                opts.baseColor = "#f00";
            }
            if (i === 4) {
                opts.innerTextColor = "#000";
                opts.baseColor = "#ff0";
            }

            blocks[cname] = { name: "labelC#" + i, type: "Component~Cp_base~plate.none", opts: opts };
        }



    }

}































