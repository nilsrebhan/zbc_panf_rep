sap.ui.define([
    "./Base",
    "../js/AAAFunctions"
], (Base, AAAFunctions) => {
    "use strict";

    return Base.extend("phs.hcm.zbcpanfrep.controller.Overview", {
        onInit: function () {
            try {
                this.AAAFunctions = new AAAFunctions(this);
                this.AAAFunctions.assignComponentModels(this);

                sap.ui.getCore().getEventBus().subscribe("zbcpanfrep", "KPIRefreshed", this.onKPIRefreshed.bind(this))

                this.getMe().then(function(me) {
                    this.getModel("me").setData(me, false);

                    this.startKPIRefresh();
                }.bind(this));
            } catch (e) {
                console.error("Fehler beim Laden von ME", e);
            }
            this.updateChartData();

        },
        onKPIRefreshed : function(oEvent){
            const kpiTag = this.getView().byId("idKpiOpen");
            kpiTag.removeStyleClass("ui5-update-blink");
            setTimeout(function () {
                kpiTag.addStyleClass("ui5-update-blink");
            }, 500);
            
        },
        updateChartData : function(){
            this.getModel("chart").setProperty("/test",[
                {
                    bukrs : "Bu1",
                    value1 : 4,
                    value2 : 3
                },
                {
                    bukrs : "Bu2",
                    value1 : 7,
                    value2 : 2
                }
            ]);
        }
    });
});