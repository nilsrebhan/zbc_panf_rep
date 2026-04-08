sap.ui.define([
    "./Base",
    "../js/AAAFunctions",
    "../js/ChartCalculator",
    "sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
    "../model/formatter",
    "sap/ui/model/json/JSONModel"
], (Base, AAAFunctions,ChartCalculator, Filter,FilterOperator,Fragment,formatter,JSONModel) => {
    "use strict";

    return Base.extend("phs.hcm.zbcpanfrep.controller.Overview", {

        formatter: formatter,

        onInit: function () {

            try {
                var viewModel = new JSONModel({ busy : true });
                this.getView().setModel(viewModel,"viewModel");

                this.AAAFunctions = new AAAFunctions(this);
                this.AAAFunctions.assignComponentModels(this);
                
                this.ChartCalculator = new phs.hcm.zbcpanfrep.ChartCalculator(this.getView().getModel("chart"));

                sap.ui.getCore().getEventBus().subscribe("zbcpanfrep", "KPIRefreshed", this.onKPIRefreshed.bind(this))

                this.getMe().then(function(me) {
                    this.getModel("me").setData(me, false);

                    this.startKPIRefresh();
                }.bind(this));

                this.getOwnerComponent().getRouter().getRoute("Showpanf").attachPatternMatched(this._onStartPanfMatched, this);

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
            // Personalteilbereich BTRTL
            var btrtls = this.getView().getModel("filterModel").getProperty("/filters/personnelSubArea")
            if(btrtls && btrtls.length > 0){

                var aBtrtlFilters = [];

					for (let index = 0; index < btrtls.length; index++) {
						const btrtl = btrtls[index];
						aBtrtlFilters.push(new Filter("Btrtl", FilterOperator.EQ, btrtl));
					}

					var oBtrtlFilter = new sap.ui.model.Filter({
						filters: aBtrtlFilters,
						and : false
					});
					
				aFilters.push(oBtrtlFilter);
			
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
            var hcApprovedBudg  = this.getView().getModel("filterModel").getProperty("/filters/HcApprovedBudg");
            if(hcApprovedBudg && hcApprovedBudg !== "2"){
				if(hcApprovedBudg === "0"){ // Nein
					aFilters.push(new Filter("HcApprovedBudg", FilterOperator.EQ, false));
				}
				if(hcApprovedBudg === "1"){ // Ja
					aFilters.push(new Filter("HcApprovedBudg", FilterOperator.EQ, true));
				}

				// wenn keine Option gewählt ist, wird kein Filter gesendet
			}
            //From Date
            //var fromDate  = this.getView().byId("dp--from-date").getDateValue()
            if(this.getView().byId("dp--from-date").getDateValue()){
                var fromDate = new Date(this.getView().byId("dp--from-date").getDateValue().getTime() - this.getView().byId("dp--from-date").getDateValue().getTimezoneOffset() * 60 *1000);
                if(fromDate){
                    aFilters.push(new Filter("InitDate", FilterOperator.GE, fromDate));
                }
            }
            // Status
            var status = this.getView().getModel("filterModel").getProperty("/filters/status")
            if(status && status.length > 0){

                var aStatusFilters = [];

					for (let index = 0; index < status.length; index++) {
						const s= status[index];
						aStatusFilters.push(new Filter("Status", FilterOperator.EQ, s));
					}

					var oStatusFilter = new sap.ui.model.Filter({
						filters: aStatusFilters,
						and : false
					});
					
				aFilters.push(oStatusFilter);
			
            }
            // Type
            var types = this.getView().getModel("filterModel").getProperty("/filters/types")
            if(types && types.length > 0){

                var aTypeFilters = [];

					for (let index = 0; index < types.length; index++) {
						const type= types[index];
						aTypeFilters.push(new Filter("Type", FilterOperator.EQ, type));
					}

					var oTypeFilter = new sap.ui.model.Filter({
						filters: aTypeFilters,
						and : false
					});
					
				aFilters.push(oTypeFilter);
			
            }
            return aFilters;
        },
        onKPIRefreshed : function(oEvent){
            const kpiTag = this.getView().byId("idKpiOpen");
            kpiTag.removeStyleClass("ui5-update-blink");
            setTimeout(function () {
                kpiTag.addStyleClass("ui5-update-blink");
            }, 500);
            
        },
        openRequest : function(oEvent){

            var o = oEvent.getSource().getBindingContext().getObject();


            var hash = "zbcpanf_mss-initiateProcess?par=mss&/ObjectId/" + o.ProcessGuid;

            var xNav = sap.ushell.Container.getService("CrossApplicationNavigation");
            var href = xNav.hrefForExternal({target : {
                        semanticObject : "zbcpanf_mss",
                        action: "initiateProcess"
                    },
                    params : {
                        par : "mss"
                    }});
            href = href + "&/ObjectId/" + o.ProcessGuid;
           sap.m.URLHelper.redirect(href, true);
        },
        
        onOpenRequestPopover : function(oEvent, id){
            var oView = this.getView();

            var sPath = "/" + this.getView().getModel().createKey("panfSet", {ProcessGuid : id});

			// create dialog lazily
			if (!this.byId("processDialog")) {
				// load asynchronous XML fragment
				Fragment.load({
					id: oView.getId(),
					name: "phs.hcm.zbcpanfrep.fragments.ProcessDialog",
                    controller : this
				}).then(function (oDialog) {
					// connect dialog to the root view of this component (models, lifecycle)
					oView.addDependent(oDialog);
                    oDialog.bindElement(sPath);
					oDialog.open();
				});
			} else {
                this.byId("processDialog").bindElement(sPath);
				this.byId("processDialog").open();
			}
        },
        onCloseDialog : function (oEvent) {
            oEvent.getSource().getParent().close();
        },
        onPanfRequested : function(oEvent){
            this.getView().getModel("viewModel").setProperty("/busy", true);
        },
        onPanfReceived : function(oEvent){
            this.getView().getModel("viewModel").setProperty("/busy", false);
        },
        _onStartPanfMatched : function(oEvent){
            try {
                var id = oEvent.getParameter("arguments").id;
                id = id.split("&")[0];
                this.getView().byId("iconTabBar").setSelectedKey("details");
                this.onOpenRequestPopover(oEvent, id);
            } catch (error) {
                
            }
        }
    });
});