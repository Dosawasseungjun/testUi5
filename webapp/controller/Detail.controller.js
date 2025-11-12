sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/m/MessageBox"
], (Controller, Fragment, JSONModel, Filter, MessageBox) => {
    "use strict";

    // 여기서 변수 생성시 클로저변수임
    // let aa;

    return Controller.extend("exam.excode30.controller.Detail", {
        onInit() {
            this.getOwnerComponent().setModel(new JSONModel({
                results : [], 
                selectedResults : []
            }), "detail");


            // this._oModel = ""; // 모델을 다른 함수에서도 접근 가능
            // this._onFunc = function() {};

            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteDetail").attachPatternMatched(this.patternMatched, this);
        },
        // URL 바뀌면 기본적으로 해당 키의 전체 데이터를 넣어두는 함수
        patternMatched(oEvent){
            let sParam1 = oEvent.getParameter('arguments').param1;
            
            let oModel = this.getOwnerComponent().getModel();
            let oDetailModel = this.getOwnerComponent().getModel("detail");


            let sKeyPath1 = oModel.createKey("/Carriers", {
                Carrid : sParam1
            })

            let aConnids = []
            // 먼저 Carrid에 연결되는 Connid를 찾기 위해 한번 read한다.
            oModel.read(sKeyPath1, {
                urlParameters : {
                    '$expand' : "to_schedules"
                },
                success : function(oReturn){
                    // debugger;
                    aConnids = oReturn.to_schedules.results;

                    let oData = oDetailModel.getData();
                    oData.results = [];
                    // (Carrid, Connid) 쌍으로 to_flights를 포함한 Spfil 데이터를 가져옴
                    for(let i=0;i<aConnids.length;i++){
                        let sKeyPath = oModel.createKey("/Spfli", {
                            Carrid : aConnids[i].Carrid,
                            Connid : aConnids[i].Connid
                        });

                        oModel.read(sKeyPath, {
                            urlParameters : {
                                '$expand' : "to_flights"
                            },
                            // filters : [oFilter],
                            // sorters : [],
                            success : function(oReturn){
                                // debugger;
                                // 비동기 함수라서 매번 refresh해줬음.
                                oData.results.push(oReturn);
                                oDetailModel.refresh();
                            },
                            error : function(oError){
                                console.log(oError);
                            }
                        })
                    }

                },
                error : function(oError){
                    console.log(oError);
                }
            })
        },
        // 7번문제 : 노선 선택 시 해당 노선의 항공편 잔여석을 차트로 표시
        // 선택 변경시 차트 변화
        onSelectionChange(oEvent){
            // debugger;
            let oDetailModel = this.getOwnerComponent().getModel("detail");
            // 만약에 이벤트에 null이 들어가 있으면 강제로 부른것이므로 차트를 지워줌.
            if(oEvent){
                let oEventData = oEvent.getParameters().listItem.getBindingContext('detail').getProperty();

                let oData = oDetailModel.getData();
                oData.selectedResults = oEventData.to_flights.results;
                oDetailModel.refresh();
            }else{
                let oData = oDetailModel.getData();
                oData.selectedResults = [];
                oDetailModel.refresh();
            }
            
        },
        // 6번 문제 - 상세하면에서 필터 적용
        //필터적용하는 함수
        onSearch(){
            let oTable = this.byId("idDetailTable");
            // debugger;
            // oTable의 선택된 것이 없게 만들고 비운 상태에서 시작함
            // 검색 조건을 모두 지웠을 때 모든 데이터를 조회하기 위함
            oTable.removeSelections();
            this.onSelectionChange(null);
            let sValue1 = this.byId("idInput1").getValue(),
                sValue2 = this.byId("idInput2").getValue(),
                sValue3 = this.byId("idInput3").getValue();
            let aFilter = []
            // new Filter(path, operator, value1, value2)
            //debugger
            let oFilter1 = new Filter("Connid", "Contains", sValue1);
            let oFilter2 = new Filter("Countryfr", "EQ", sValue2);
            let oFilter3 = new Filter("Cityto", "EQ", sValue3);

            if(sValue1) aFilter.push(oFilter1);
            if(sValue2) aFilter.push(oFilter2);
            if(sValue3) aFilter.push(oFilter3);

            this.byId("idDetailTable").getBinding("items").filter(aFilter);
        },
        // 뒤로가기 버튼 - 가산점 문제
        onBackButton(){
            let that = this;
            MessageBox.confirm("메인 화면으로 이동하시겠습니까?", {
                title: "Confirm custom title",
                actions: [ sap.m.MessageBox.Action.OK,
                        sap.m.MessageBox.Action.CANCEL ],
                onClose: function(action) {
                    if(action === "OK") {
                        let oRouter = that.getOwnerComponent().getRouter();
                        // debugger;
                        oRouter.navTo("RouteMain", {}, true);
                    }else{
                        // CANCEL 버튼 클릭시 로직
                    }
                }
            });
        }
    });
});