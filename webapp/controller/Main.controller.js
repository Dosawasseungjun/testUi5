sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel"
], (Controller, Fragment, JSONModel) => {
    "use strict";

    //클로저 변수

    return Controller.extend("exam.excode30.controller.Main", {
        onInit() {
            this.getOwnerComponent().setModel(new JSONModel({
                results : []
            }), "selected");

            // this에다가 변수생성
            this._oRouter = this.getOwnerComponent().getRouter();
            this._oSelectedModel = this.getOwnerComponent().getModel("selected");
            this._oModel = this.getOwnerComponent().getModel();

            this._oRouter.getRoute("RouteMain").attachPatternMatched(this.patternMatched, this);
        },
        patternMatched(oEvent){
            this._oSelectedModel.setData({results : []}, false);
        },
        // 2번문제 - Dialog 구성 및 데이터 조회
        // Dialog 띄우고 모델 설정하기
        onAddCarrier(){
            let oDialog = sap.ui.getCore().byId("idDialog");

            if(!oDialog){ 
                let that = this;
                Fragment.load({
                    name : "exam.excode30.view.fragment.Dialog",
                    type : "XML",
                    controller :this // 이게 있어야 해당 fragment에서 controller를 사용할 것이다.
                }).then(function(oDialog){
                    oDialog.setModel(that._oModel);
                    oDialog.open();
                })
            }else{
                oDialog.open();
            }
        },
        // Dialog에서 선택한 요소 selected 모델에 추가
        onOKButton(){
            let oDialog = sap.ui.getCore().byId("idDialog");
            let oTable = sap.ui.getCore().byId("idCarrierTable");
            
            // 선택한 요소가 없으면 그냥 아무 행동도 안함
            let sPath = oTable.getSelectedItem() !== null ? 
                oTable.getSelectedContextPaths()[0] : null;
            if(sPath === null) return ;
            
            // debugger;

            this._oModel.read(sPath, {
                urlParameters : {
                    '$expand' : "to_schedules"
                },
                // filters : [oFilter],
                // sorters : [],
                success : function(oReturn){
                    let oData = this._oSelectedModel.getData();
                    oData.results.push(oReturn);
                    this._oSelectedModel.refresh();
                    // 선택 완료했으면 선택된 요소는 지워줌.
                    oTable.removeSelections();

                    // console.log(oReturn.to_schedules);
                    oDialog.close();
                    // debugger;

                }.bind(this),
                error : function(oError){
                    console.log(oError);
                }
            });
        },
        onClose(){
            let oDialog = sap.ui.getCore().byId("idDialog");
            oDialog.close();
        },
        // 3번문제 - 다건 삭제 기능 구현
        onDelete(){
            let oTable = this.byId("idSelectedTable");

            let oData = this._oSelectedModel.getData();
            let aSelectedIndices = oTable.getSelectedIndices();
            let aNewArray = [];
            
            // 모든 요소를 돌며 검사
            for(let i=0;i<oData.results.length;i++){
                let bSame = false;
                for(let j=0;j<aSelectedIndices.length;j++){
                    if(i == aSelectedIndices[j]) bSame = true;
                }
                if(!bSame) aNewArray.push(oData.results[i]);
            }

            // selected 모델 재할당
            this._oSelectedModel.setData({
                results : aNewArray
            }, false)
            
        },
        // 상세정보 확인하는 버튼 -> router로 이동(매개변수 1개 : Carrid)
        onDetailButtonPress(oEvent){
            let oData = oEvent.getSource().getParent().getBindingContext('selected').getProperty();
            let sCarrid = oData.Carrid;
            // debugger;
            this._oRouter.navTo("RouteDetail", {
                param1 : sCarrid
            }, false);
        }
    });
});