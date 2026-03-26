import * as pulumi from "@pulumi/pulumi";
import * as resources from "@pulumi/azure-native/resources";

const config = new pulumi.Config();
const environment = config.require("environment");
const location = new pulumi.Config("azure-native").require("location");

const projectName = pulumi.getProject();

const resourceGroup = new resources.ResourceGroup("rg", {
    resourceGroupName: `${projectName}-${environment}-rg`,
    location: location,
    tags: {
        environment: environment,
        managedBy: "pulumi",
    },
});

export const resourceGroupName = resourceGroup.name;
export const resourceGroupId = resourceGroup.id;
