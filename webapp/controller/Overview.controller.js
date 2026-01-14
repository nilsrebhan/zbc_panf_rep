sap.ui.define([
    "./Base",
    "../js/AAAFunctions",
    "../js/ChartCalculator",
    "sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
], (Base, AAAFunctions,ChartCalculator, Filter,FilterOperator) => {
    "use strict";

    return Base.extend("phs.hcm.zbcpanfrep.controller.Overview", {
        onInit: function () {



            try {
                this.AAAFunctions = new AAAFunctions(this);
                this.AAAFunctions.assignComponentModels(this);
                
                this.ChartCalculator = new phs.hcm.zbcpanfrep.ChartCalculator(this.getView().getModel("chart"));

                sap.ui.getCore().getEventBus().subscribe("zbcpanfrep", "KPIRefreshed", this.onKPIRefreshed.bind(this))

                this.getMe().then(function(me) {
                    this.getModel("me").setData(me, false);

                    this.startKPIRefresh();
                }.bind(this));
            } catch (e) {
                console.error("Fehler beim Laden von ME", e);
            }
            this.onFilter();

        },
        onFilter : function(){

			var aFilters = this.buildFilters();
            this.getModel("chart").setProperty("/busy", true);
			this.getChartData(aFilters).then(function(oData){
                this.ChartCalculator.doCalculations(oData);
                this.getModel("chart").setProperty("/busy", false);
            }.bind(this));

            this.getView().byId("table-overview").getBinding("rows").filter(aFilters);
		},
        buildFilters : function(){
            var aFilters = [];

            // Companies
            var companies = this.getView().getModel("filterModel").getProperty("/filters/company")
            if(companies && companies.length > 0){

                var aCompanyFilters = [];

					for (let index = 0; index < companies.length; index++) {
						const company = companies[index];
						aCompanyFilters.push(new Filter("Bukrs", FilterOperator.EQ, company));
					}

					var oCompanyFilter = new sap.ui.model.Filter({
						filters: aCompanyFilters,
						and : false
					});
					
				aFilters.push(oCompanyFilter);
			
            }
            // Departments
            var departments = this.getView().getModel("filterModel").getProperty("/filters/department")
            if(departments && departments.length > 0){

                var aDepartmentFilters = [];

					for (let index = 0; index < departments.length; index++) {
						const department = departments[index];
						aDepartmentFilters.push(new Filter("Department", FilterOperator.EQ, department));
					}

					var oDepartmentFilter = new sap.ui.model.Filter({
						filters: aDepartmentFilters,
						and : false
					});
					
				aFilters.push(oDepartmentFilter);
			
            }
            // HC Planung
            var hcPlanung  = this.getView().getModel("filterModel").getProperty("/filters/HcPlanung");
            if(hcPlanung && hcPlanung !== "2"){
				if(hcPlanung === "0"){ // Nein
					aFilters.push(new Filter("HcPlanung", FilterOperator.EQ, false));
				}
				if(hcPlanung === "1"){ // Ja
					aFilters.push(new Filter("HcPlanung", FilterOperator.EQ, true));
				}

				// wenn keine Option gewählt ist, wird kein Filter gesendet
			}

            //HcApprovedBudg
            var HcApprovedBudg  = this.getView().getModel("filterModel").getProperty("/filters/HcApprovedBudg");
            if(hcPlanung && hcPlanung !== "2"){
				if(hcPlanung === "0"){ // Nein
					aFilters.push(new Filter("HcApprovedBudg", FilterOperator.EQ, false));
				}
				if(hcPlanung === "1"){ // Ja
					aFilters.push(new Filter("HcApprovedBudg", FilterOperator.EQ, true));
				}

				// wenn keine Option gewählt ist, wird kein Filter gesendet
			}
            //From Date
            var fromDate  = this.getView().byId("dp--from-date").getDateValue()
            if(fromDate){
                aFilters.push(new Filter("InitDate", FilterOperator.GE, fromDate));
            }
            return aFilters;
        },
        onKPIRefreshed : function(oEvent){
            const kpiTag = this.getView().byId("idKpiOpen");
            kpiTag.removeStyleClass("ui5-update-blink");
            setTimeout(function () {
                kpiTag.addStyleClass("ui5-update-blink");
            }, 500);
            
        }
    });
});